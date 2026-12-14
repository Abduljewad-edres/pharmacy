import 'dotenv/config'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import multer from 'multer'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { join, extname, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contentModels, ContactMessage, Order, Sequence, SiteSettings } from './models.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const uploadsDir = join(__dirname, 'uploads')
mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    cb(null, `receipt-${unique}${extname(file.originalname).toLowerCase()}`)
  },
})

const receiptUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) cb(null, true)
    else cb(new Error('Only image files (JPEG, PNG, WebP, GIF) are accepted.'))
  },
})

const port = Number(process.env.PORT || 5000)
const jwtSecret = process.env.JWT_SECRET
const adminUsername = process.env.ADMIN_USERNAME
const adminPassword = process.env.ADMIN_PASSWORD
const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH
const allowedOrigins = [
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
  process.env.RENDER_EXTERNAL_URL,
].filter(Boolean)

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required in the server environment.')
if (!jwtSecret || jwtSecret.length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters.')
if (!adminUsername || (!adminPassword && !adminPasswordHash)) {
  throw new Error('Set ADMIN_USERNAME and either ADMIN_PASSWORD or ADMIN_PASSWORD_HASH.')
}

const passwordHash = adminPasswordHash || await bcrypt.hash(adminPassword, 12)
const app = express()
app.set('trust proxy', 1)
const collectionKeys = Object.keys(contentModels)
const statuses = ['Received', 'Confirmed', 'Processing', 'Ready', 'Completed', 'Cancelled']
const publicSubmissionLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 })
const defaultSettings = {
  pharmacyName: 'MediCare',
  tagline: 'Your trusted community pharmacy dedicated to your health and wellbeing.',
  phone: '+44 70 0000 0000',
  email: 'info@medicare-pharmacy.com',
  address: '123 High Street, London',
  whatsappNumber: '447000000000',
  heroTitle: 'Your Trusted Pharmacy for Better Health',
  heroDescription: 'Quality medicines, expert advice, and compassionate care — all in one place.',
  aboutTitle: 'About MediCare Pharmacy',
  aboutDescription: 'Serving our community with quality care and trusted medicines for over 15 years.',
  servicesTitle: 'Our Services',
  servicesDescription: 'Comprehensive healthcare services designed around your needs.',
  medicinesTitle: 'Find Medicines',
  categoriesTitle: 'Medicine Categories',
  categoriesDescription: 'Browse medicines by health category',
  healthAdviceTitle: 'Health Advice',
  healthAdviceDescription: 'Expert health tips and articles from our qualified pharmacists.',
  promotionsTitle: 'Promotions & Offers',
  promotionsDescription: 'Latest discounts, new arrivals, and seasonal deals.',
  faqTitle: 'Frequently Asked Questions',
  faqDescription: 'Everything you need to know about our services.',
  contactTitle: 'Contact Us',
  contactDescription: "We're here to help. Reach out to our friendly team.",
  requestTitle: 'Request a Medicine',
  requestDescription: "Fill in the form and we'll confirm availability and arrange delivery or collection.",
}

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}))
app.use(cors((req, callback) => {
  const requestOrigin = req.get('origin')
  const sameOrigin = `${req.protocol}://${req.get('host')}`
  const isAllowed = !requestOrigin
    || allowedOrigins.includes('*')
    || allowedOrigins.includes(requestOrigin)
    || requestOrigin === sameOrigin
  callback(null, { origin: isAllowed, credentials: true })
}))
app.use(express.json({ limit: '1mb' }))
app.use('/uploads', express.static(uploadsDir))

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

function requireAdmin(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ message: 'Admin authentication is required.' })

  try {
    const payload = jwt.verify(token, jwtSecret)
    if (payload.role !== 'admin' || payload.username !== adminUsername) {
      return res.status(401).json({ message: 'Your admin session is invalid.' })
    }
    req.admin = payload
    return next()
  } catch {
    return res.status(401).json({ message: 'Your admin session has expired. Please sign in again.' })
  }
}

function optionalAdmin(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (token) {
    try {
      const payload = jwt.verify(token, jwtSecret)
      if (payload.role === 'admin' && payload.username === adminUsername) req.admin = payload
    } catch {
      req.admin = undefined
    }
  }
  return next()
}

function getCollection(req, res, next) {
  const model = contentModels[req.params.collection]
  if (!model) return res.status(404).json({ message: 'Content collection not found.' })
  req.contentModel = model
  req.collectionName = req.params.collection
  return next()
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

function normalizeMedicinePayload(input, isCreate = false) {
  const data = { ...input }
  if (isCreate || 'name' in data) data.name = cleanText(data.name, 160)
  if (isCreate && !data.name) return { error: 'Medicine name is required.' }
  if (isCreate || 'category' in data) data.category = cleanText(data.category, 100)
  if (isCreate || 'description' in data) data.description = cleanText(data.description, 1500)
  if (isCreate || 'dosage' in data) data.dosage = cleanText(data.dosage, 120)
  if (isCreate || 'manufacturer' in data) data.manufacturer = cleanText(data.manufacturer, 120)
  if (isCreate || 'batchNumber' in data) data.batchNumber = cleanText(data.batchNumber, 80)
  if (isCreate || 'image' in data) data.image = cleanText(data.image, 500)

  if (isCreate || 'price' in data) {
    const price = Number(data.price ?? 0)
    if (!Number.isFinite(price) || price < 0) return { error: 'Price must be a valid non-negative number.' }
    data.price = price
  }

  if (isCreate || 'stockQuantity' in data) {
    const stockQuantity = Number(data.stockQuantity ?? 0)
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      return { error: 'Stock amount must be a whole number of 0 or more.' }
    }
    data.stockQuantity = stockQuantity
  }

  if (isCreate || 'producedDate' in data) {
    const producedDate = cleanText(data.producedDate, 20)
    if (producedDate && !isValidDateString(producedDate)) {
      return { error: 'Produced date must be a valid YYYY-MM-DD date.' }
    }
    data.producedDate = producedDate
  }

  if (isCreate || 'expireDate' in data) {
    const expireDate = cleanText(data.expireDate, 20)
    if (expireDate && !isValidDateString(expireDate)) {
      return { error: 'Expire date must be a valid YYYY-MM-DD date.' }
    }
    data.expireDate = expireDate
  }

  if (data.producedDate && data.expireDate && data.expireDate < data.producedDate) {
    return { error: 'Expire date cannot be earlier than the produced date.' }
  }

  if ('prescriptionRequired' in data || isCreate) {
    data.prescriptionRequired = Boolean(data.prescriptionRequired)
  }

  const allowedAvailability = ['In Stock', 'Limited Stock', 'Out of Stock']
  if (typeof data.stockQuantity === 'number' && data.stockQuantity === 0) {
    data.availability = 'Out of Stock'
  } else if (isCreate || 'availability' in data) {
    const availability = cleanText(data.availability, 40)
    data.availability = allowedAvailability.includes(availability) ? availability : 'In Stock'
  }

  return { data }
}

async function seedData() {
  for (const collection of collectionKeys) {
    const model = contentModels[collection]
    if (await model.exists({})) continue

    const file = new URL(`../src/data/${collection}.json`, import.meta.url)
    const records = JSON.parse(await readFile(file, 'utf8'))
    if (records.length) {
      await model.insertMany(records)
      const maxId = Math.max(...records.map(record => Number(record.id) || 0))
      await Sequence.findByIdAndUpdate(collection, { $max: { value: maxId } }, { upsert: true })
    }
  }

  await SiteSettings.updateOne(
    { key: 'public' },
    { $setOnInsert: { values: defaultSettings } },
    { upsert: true },
  )
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.post('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), asyncRoute(async (req, res) => {
  const username = cleanText(req.body?.username, 100)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (username !== adminUsername || !await bcrypt.compare(password, passwordHash)) {
    return res.status(401).json({ message: 'Incorrect username or password.' })
  }

  const token = jwt.sign({ role: 'admin', username }, jwtSecret, { expiresIn: '8h' })
  return res.json({ token, username })
}))

app.get('/api/auth/me', requireAdmin, (req, res) => res.json({ username: req.admin.username }))

app.get('/api/content/:collection', optionalAdmin, getCollection, asyncRoute(async (req, res) => {
  const filter = req.admin ? {} : { isPublished: { $ne: false } }
  const entries = await req.contentModel.find(filter).sort({ id: 1 }).lean()
  return res.json(entries)
}))

app.post('/api/content/:collection', requireAdmin, getCollection, asyncRoute(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'A content record is required.' })
  }
  let payload = req.body
  if (req.collectionName === 'medicines') {
    const { data, error } = normalizeMedicinePayload(req.body, true)
    if (error) return res.status(400).json({ message: error })
    payload = data
  }
  const sequence = await Sequence.findByIdAndUpdate(
    req.collectionName,
    { $inc: { value: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  const record = await req.contentModel.create({ ...payload, id: sequence.value })
  return res.status(201).json(record)
}))

app.put('/api/content/:collection/:id', requireAdmin, getCollection, asyncRoute(async (req, res) => {
  const updates = { ...req.body }
  for (const field of ['_id', 'id', '__v', 'createdAt', 'updatedAt']) delete updates[field]
  if (!Object.keys(updates).length) return res.status(400).json({ message: 'Provide fields to update.' })
  let payload = updates
  if (req.collectionName === 'medicines') {
    const { data, error } = normalizeMedicinePayload(updates, false)
    if (error) return res.status(400).json({ message: error })
    payload = data
  }
  const record = await req.contentModel.findByIdAndUpdate(req.params.id, { $set: payload }, {
    new: true,
    runValidators: true,
  })
  if (!record) return res.status(404).json({ message: 'Content record not found.' })
  return res.json(record)
}))

app.delete('/api/content/:collection/:id', requireAdmin, getCollection, asyncRoute(async (req, res) => {
  const record = await req.contentModel.findByIdAndDelete(req.params.id)
  if (!record) return res.status(404).json({ message: 'Content record not found.' })
  return res.status(204).end()
}))

app.get('/api/settings', asyncRoute(async (req, res) => {
  const settings = await SiteSettings.findOne({ key: 'public' }).lean()
  return res.json(settings?.values || defaultSettings)
}))

app.put('/api/settings', requireAdmin, asyncRoute(async (req, res) => {
  const allowedFields = Object.keys(defaultSettings)
  const incoming = req.body?.values
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    return res.status(400).json({ message: 'Settings must be provided as an object.' })
  }
  const values = { ...defaultSettings }
  for (const field of allowedFields) {
    if (typeof incoming[field] === 'string') values[field] = cleanText(incoming[field], 500)
  }
  await SiteSettings.updateOne({ key: 'public' }, { $set: { values } }, { upsert: true })
  return res.json(values)
}))

app.post('/api/orders', publicSubmissionLimit, receiptUpload.single('receipt'), asyncRoute(async (req, res) => {
  const name = cleanText(req.body?.name, 120)
  const phone = cleanText(req.body?.phone, 40)
  const medicine = cleanText(req.body?.medicine, 160)
  const quantity = Number(req.body?.quantity)
  const notes = cleanText(req.body?.notes, 1000)
  if (!name || !phone || !medicine || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    return res.status(400).json({ message: 'Enter your name, phone number, medicine, and a quantity from 1 to 100.' })
  }

  const receiptUrl = req.file ? `/uploads/${req.file.filename}` : ''
  const orderNumber = `PH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  const order = await Order.create({
    orderNumber,
    name,
    phone,
    medicine,
    quantity,
    notes,
    receiptUrl,
    status: 'Received',
    statusHistory: [{ status: 'Received' }],
  })
  return res.status(201).json({ orderNumber: order.orderNumber, status: order.status })
}))

app.get('/api/orders/track', asyncRoute(async (req, res) => {
  const orderNumber = cleanText(req.query.orderNumber, 40).toUpperCase()
  const phone = cleanText(req.query.phone, 40)
  if (!orderNumber || !phone) return res.status(400).json({ message: 'Order reference and phone number are required.' })
  const order = await Order.findOne({ orderNumber, phone }).select('orderNumber status statusHistory updatedAt').lean()
  if (!order) return res.status(404).json({ message: 'No matching order was found. Check the reference and phone number.' })
  return res.json(order)
}))

app.get('/api/orders', requireAdmin, asyncRoute(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).lean()
  return res.json(orders)
}))

app.patch('/api/orders/:id/status', requireAdmin, asyncRoute(async (req, res) => {
  const status = cleanText(req.body?.status, 30)
  if (!statuses.includes(status)) return res.status(400).json({ message: 'Choose a valid order status.' })
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found.' })
  if (order.status !== status) {
    order.status = status
    order.statusHistory.push({ status })
    await order.save()
  }
  return res.json(order)
}))

app.post('/api/messages', publicSubmissionLimit, asyncRoute(async (req, res) => {
  const name = cleanText(req.body?.name, 120)
  const email = cleanText(req.body?.email, 254).toLowerCase()
  const subject = cleanText(req.body?.subject, 160)
  const message = cleanText(req.body?.message, 3000)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return res.status(400).json({ message: 'Enter your name, a valid email address, and a message.' })
  }
  const savedMessage = await ContactMessage.create({ name, email, subject, message })
  return res.status(201).json({ id: savedMessage._id, status: savedMessage.status })
}))

app.get('/api/messages', requireAdmin, asyncRoute(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean()
  return res.json(messages)
}))

app.patch('/api/messages/:id/status', requireAdmin, asyncRoute(async (req, res) => {
  const status = cleanText(req.body?.status, 20)
  if (!['New', 'Resolved'].includes(status)) return res.status(400).json({ message: 'Choose a valid message status.' })
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true })
  if (!message) return res.status(404).json({ message: 'Contact message not found.' })
  return res.json(message)
}))

app.get('/api/admin/summary', requireAdmin, asyncRoute(async (req, res) => {
  const [orders, collections, medicines] = await Promise.all([
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Promise.all(collectionKeys.map(async key => [key, await contentModels[key].countDocuments()])),
    contentModels.medicines.find().sort({ id: 1 }).lean(),
  ])
  const today = new Date().toISOString().slice(0, 10)
  const soonDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const toAlertSummary = medicine => ({
    _id: medicine._id,
    id: medicine.id,
    name: medicine.name,
    category: medicine.category || '',
    stockQuantity: typeof medicine.stockQuantity === 'number' ? medicine.stockQuantity : null,
    availability: medicine.availability || '',
    producedDate: medicine.producedDate || '',
    expireDate: medicine.expireDate || '',
    batchNumber: medicine.batchNumber || '',
    isPublished: medicine.isPublished !== false,
  })

  const expired = medicines
    .filter(medicine => isValidDateString(medicine.expireDate) && medicine.expireDate <= today)
    .map(toAlertSummary)
  const outOfStock = medicines
    .filter(medicine => (typeof medicine.stockQuantity === 'number' && medicine.stockQuantity <= 0) || medicine.availability === 'Out of Stock')
    .map(toAlertSummary)
  const expiringSoon = medicines
    .filter(medicine => isValidDateString(medicine.expireDate) && medicine.expireDate > today && medicine.expireDate <= soonDate)
    .map(toAlertSummary)

  return res.json({
    orderCount: orders.reduce((total, group) => total + group.count, 0),
    newMessageCount: await ContactMessage.countDocuments({ status: 'New' }),
    ordersByStatus: Object.fromEntries(orders.map(group => [group._id, group.count])),
    contentCounts: Object.fromEntries(collections),
    medicineAlerts: {
      expired,
      outOfStock,
      expiringSoon,
    },
  })
}))

const clientDistDir = join(__dirname, '..', 'dist')
const clientIndexFile = join(clientDistDir, 'index.html')

if (existsSync(clientIndexFile)) {
  app.use(express.static(clientDistDir))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next()
    }
    return res.sendFile(clientIndexFile)
  })
}

app.use((err, req, res, next) => {
  console.error(err)
  if (res.headersSent) return next(err)
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: 'The submitted data is invalid.', details: err.message })
  }
  if (err.code === 11000) return res.status(409).json({ message: 'A record with that value already exists.' })
  return res.status(500).json({ message: 'An unexpected server error occurred.' })
})

await mongoose.connect(process.env.MONGODB_URI)
await seedData()
app.listen(port, () => console.log(`Pharmacy API listening on port ${port}`))
