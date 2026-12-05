import mongoose from 'mongoose'

const contentSchema = new mongoose.Schema(
  { id: { type: Number, required: true } },
  { strict: false, timestamps: true, versionKey: false },
)

const collectionNames = {
  medicines: 'Medicine',
  categories: 'Category',
  promotions: 'Promotion',
  services: 'Service',
  testimonials: 'Testimonial',
  healthTips: 'HealthTip',
}

export const contentModels = Object.fromEntries(
  Object.entries(collectionNames).map(([collection, modelName]) => [
    collection,
    mongoose.models[modelName] || mongoose.model(modelName, contentSchema, collection),
  ]),
)

const sequenceSchema = new mongoose.Schema(
  { _id: String, value: { type: Number, default: 0 } },
  { versionKey: false },
)

export const Sequence = mongoose.models.Sequence || mongoose.model('Sequence', sequenceSchema)

const siteSettingsSchema = new mongoose.Schema(
  { key: { type: String, unique: true }, values: { type: mongoose.Schema.Types.Mixed, required: true } },
  { versionKey: false, timestamps: true },
)

export const SiteSettings = mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    medicine: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    notes: { type: String, default: '' },
    receiptUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Received', 'Confirmed', 'Processing', 'Ready', 'Completed', 'Cancelled'],
      default: 'Received',
    },
    statusHistory: [{ status: String, changedAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true, versionKey: false },
)

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema)

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, default: '' },
    message: { type: String, required: true },
    status: { type: String, enum: ['New', 'Resolved'], default: 'New' },
  },
  { timestamps: true, versionKey: false },
)

export const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema)
