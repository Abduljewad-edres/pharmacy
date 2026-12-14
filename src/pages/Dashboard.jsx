import { useCallback, useEffect, useState } from 'react'
import { FaBell, FaBoxes, FaChartLine, FaClipboardList, FaCog, FaExclamationTriangle, FaSignOutAlt } from 'react-icons/fa'
import { apiRequest } from '../lib/api'
import { collectionNames, useCms } from '../context/CmsContext'

const collectionLabels = {
  medicines: 'Medicines',
  categories: 'Categories',
  promotions: 'Promotions',
  services: 'Services',
  testimonials: 'Testimonials',
  healthTips: 'Health articles',
}

const templates = {
  medicines: {
    name: '',
    category: '',
    dosage: '',
    manufacturer: '',
    batchNumber: '',
    description: '',
    availability: 'In Stock',
    stockQuantity: 0,
    producedDate: '',
    expireDate: '',
    prescriptionRequired: false,
    price: 0,
    image: '',
  },
  categories: { name: '', icon: 'FaPills', count: 0 },
  promotions: { title: '', description: '', badge: '', badgeColor: 'green', image: '', expires: '' },
  services: { name: '', description: '', icon: 'FaPills', color: 'green' },
  testimonials: { name: '', rating: 5, text: '', avatar: '', role: '' },
  healthTips: { title: '', excerpt: '', content: '', image: '', date: new Date().toISOString().slice(0, 10), category: '' },
}

const availabilityOptions = ['In Stock', 'Limited Stock', 'Out of Stock']
const getTodayIsoDate = () => new Date().toISOString().slice(0, 10)
const isMedicineExpired = medicine => Boolean(medicine?.expireDate && medicine.expireDate <= getTodayIsoDate())
const isMedicineOutOfStock = medicine => (
  (typeof medicine?.stockQuantity === 'number' && medicine.stockQuantity <= 0)
  || medicine?.availability === 'Out of Stock'
)

const orderStatuses = ['Received', 'Confirmed', 'Processing', 'Ready', 'Completed', 'Cancelled']
const inputClass = 'w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      localStorage.setItem('adminToken', result.token)
      window.location.reload()
    } catch (requestError) {
      setError(requestError.message)
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 p-8">
        <a href="/" className="text-sm text-green-600 hover:underline">← Back to pharmacy</a>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-5">Admin sign in</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-6">Sign in to manage pharmacy content and requests.</p>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
        <input autoComplete="username" required value={username} onChange={event => setUsername(event.target.value)} className={`${inputClass} mb-4`} />
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
        <input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} className={`${inputClass} mb-5`} />
        {error && <p role="alert" className="text-sm text-red-600 mb-4">{error}</p>}
        <button disabled={busy} className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold rounded-lg py-3">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

function ContentManager({ collection, onContentChanged, editTargetId, onEditTargetHandled }) {
  const { data } = useCms()
  const [records, setRecords] = useState([])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(() => ({ ...templates[collection], isPublished: true }))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const loadRecords = useCallback(async () => {
    setRecords(await apiRequest(`/content/${collection}`))
  }, [collection])

  useEffect(() => {
    Promise.resolve()
      .then(loadRecords)
      .catch(requestError => setError(requestError.message))
  }, [collection, loadRecords])

  const editRecord = useCallback(record => {
    setSelected(record)
    setError('')
    setForm({
      ...Object.fromEntries(Object.keys(templates[collection]).map(key => [key, record[key] ?? templates[collection][key]])),
      isPublished: record.isPublished !== false,
    })
  }, [collection])

  useEffect(() => {
    if (!editTargetId || !records.length) return
    const target = records.find(record => record._id === editTargetId)
    if (!target) return
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      editRecord(target)
      onEditTargetHandled?.()
    })
    return () => { active = false }
  }, [editTargetId, records, editRecord, onEditTargetHandled])

  const handleStockChange = rawValue => {
    const stockQuantity = Math.max(0, Math.floor(Number(rawValue) || 0))
    setForm(current => {
      let availability = current.availability
      if (stockQuantity === 0) availability = 'Out of Stock'
      else if (current.availability === 'Out of Stock') availability = stockQuantity <= 5 ? 'Limited Stock' : 'In Stock'
      return { ...current, stockQuantity, availability }
    })
  }

  const saveRecord = async event => {
    event.preventDefault()
    setError('')
    if (collection === 'medicines' && form.producedDate && form.expireDate && form.expireDate < form.producedDate) {
      setError('Expire date cannot be earlier than the produced date.')
      return
    }
    setBusy(true)
    try {
      if (selected) {
        await apiRequest(`/content/${collection}/${selected._id}`, { method: 'PUT', body: JSON.stringify(form) })
      } else {
        await apiRequest(`/content/${collection}`, { method: 'POST', body: JSON.stringify(form) })
      }
      setSelected(null)
      setForm({ ...templates[collection], isPublished: true })
      await Promise.all([loadRecords(), onContentChanged()])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const deleteRecord = async record => {
    if (!window.confirm(`Delete "${record.name || record.title}"? This cannot be undone.`)) return
    setError('')
    try {
      await apiRequest(`/content/${collection}/${record._id}`, { method: 'DELETE' })
      if (selected?._id === record._id) {
        setSelected(null)
        setForm({ ...templates[collection], isPublished: true })
      }
      await Promise.all([loadRecords(), onContentChanged()])
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const fields = Object.keys(templates[collection])
  const categorySuggestions = data.categories?.map(category => category.name).filter(Boolean) || []

  return (
    <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] gap-6">
      <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg text-gray-900 dark:text-white">{collectionLabels[collection]}</h2>
          <button onClick={() => { setSelected(null); setForm({ ...templates[collection], isPublished: true }); setError('') }} className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-3 py-2 text-sm font-medium">Add new</button>
        </div>
        {records.length ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {records.map(record => {
              const expired = collection === 'medicines' && isMedicineExpired(record)
              const outOfStock = collection === 'medicines' && isMedicineOutOfStock(record)
              return (
                <div key={record._id} className="flex items-center justify-between gap-3 py-3">
                  <button onClick={() => editRecord(record)} className="text-left min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm text-gray-900 dark:text-white truncate">{record.name || record.title}</span>
                      {expired && <span className="rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 px-2 py-0.5 text-[11px] font-semibold">Expired</span>}
                      {outOfStock && <span className="rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[11px] font-semibold">Out of stock</span>}
                    </div>
                    {collection === 'medicines' ? (
                      <span className="block text-xs text-gray-500 mt-0.5 truncate">
                        {record.category || 'Uncategorized'}
                        {record.dosage ? ` · ${record.dosage}` : ''}
                        {typeof record.stockQuantity === 'number' ? ` · Stock: ${record.stockQuantity}` : ''}
                        {record.expireDate ? ` · Exp: ${record.expireDate}` : ''}
                      </span>
                    ) : (
                      <span className="block text-xs text-gray-500 truncate">{record.category || record.description || record.badge || ''}</span>
                    )}
                  </button>
                  <button onClick={() => deleteRecord(record)} className="text-xs text-red-600 hover:underline shrink-0">Delete</button>
                </div>
              )
            })}
          </div>
        ) : <p className="text-sm text-gray-500 py-5">No records yet.</p>}
      </section>

      <form onSubmit={saveRecord} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5 h-fit">
        <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">
          {selected ? `Edit ${collection === 'medicines' ? 'medicine' : 'record'}` : `Create ${collection === 'medicines' ? 'medicine' : 'record'}`}
        </h2>
        {collection === 'medicines' ? (
          <div className="grid gap-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Medicine Name <span className="text-red-500">*</span>
                <input required value={form.name ?? ''} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Paracetamol 500mg" className={`${inputClass} mt-1`} />
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Category <span className="text-red-500">*</span>
                <input required list="medicine-category-options" value={form.category ?? ''} onChange={event => setForm({ ...form, category: event.target.value })} placeholder="e.g. Pain Relief" className={`${inputClass} mt-1`} />
                <datalist id="medicine-category-options">
                  {categorySuggestions.map(category => <option key={category} value={category} />)}
                </datalist>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Dosage / Pack Size <span className="text-red-500">*</span>
                <input required value={form.dosage ?? ''} onChange={event => setForm({ ...form, dosage: event.target.value })} placeholder="e.g. 500mg · 20 tablets" className={`${inputClass} mt-1`} />
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Manufacturer / Brand <span className="text-red-500">*</span>
                <input required value={form.manufacturer ?? ''} onChange={event => setForm({ ...form, manufacturer: event.target.value })} placeholder="e.g. MediCore Pharma" className={`${inputClass} mt-1`} />
              </label>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Batch Number <span className="text-red-500">*</span>
                <input required value={form.batchNumber ?? ''} onChange={event => setForm({ ...form, batchNumber: event.target.value })} placeholder="e.g. PCM-2026-01" className={`${inputClass} mt-1`} />
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Price (ETB) <span className="text-red-500">*</span>
                <input required type="number" min="0" step="0.01" value={form.price ?? 0} onChange={event => setForm({ ...form, price: Number(event.target.value) })} className={`${inputClass} mt-1`} />
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Amount in Stock <span className="text-red-500">*</span>
                <input required type="number" min="0" step="1" value={form.stockQuantity ?? 0} onChange={event => handleStockChange(event.target.value)} className={`${inputClass} mt-1`} />
              </label>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Produced Date <span className="text-red-500">*</span>
                <input required type="date" value={form.producedDate ?? ''} onChange={event => setForm({ ...form, producedDate: event.target.value })} className={`${inputClass} mt-1`} />
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Expire Date <span className="text-red-500">*</span>
                <input required type="date" min={form.producedDate || undefined} value={form.expireDate ?? ''} onChange={event => setForm({ ...form, expireDate: event.target.value })} className={`${inputClass} mt-1`} />
              </label>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Availability
                <select value={form.availability ?? 'In Stock'} onChange={event => setForm({ ...form, availability: event.target.value })} className={`${inputClass} mt-1`}>
                  {availabilityOptions.map(status => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
            </div>

            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Image URL
              <input value={form.image ?? ''} onChange={event => setForm({ ...form, image: event.target.value })} placeholder="https://..." className={`${inputClass} mt-1`} />
            </label>

            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Description &amp; Usage Notes <span className="text-red-500">*</span>
              <textarea required rows={3} value={form.description ?? ''} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Indications, dosage guidance, storage, or precautions..." className={`${inputClass} mt-1`} />
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={Boolean(form.prescriptionRequired)} onChange={event => setForm({ ...form, prescriptionRequired: event.target.checked })} />
              Prescription required
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={form.isPublished !== false} onChange={event => setForm({ ...form, isPublished: event.target.checked })} />
              Published on public pages
            </label>
          </div>
        ) : (
          <div className="grid gap-3">
            {fields.map(field => {
              const value = form[field]
              const isLong = ['description', 'content', 'excerpt', 'text', 'tagline', 'heroTitle', 'heroDescription', 'aboutDescription', 'servicesDescription', 'healthAdviceDescription', 'promotionsDescription', 'faqDescription', 'contactDescription', 'requestDescription', 'address'].includes(field)
              return (
                <label key={field} className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                  {field}
                  {isLong ? (
                    <textarea rows={field === 'content' ? 5 : 3} value={value ?? ''} onChange={event => setForm({ ...form, [field]: event.target.value })} className={`${inputClass} mt-1`} />
                  ) : (
                    <input type={typeof value === 'number' ? 'number' : 'text'} value={value ?? ''} onChange={event => setForm({ ...form, [field]: typeof value === 'number' ? Number(event.target.value) : event.target.value })} className={`${inputClass} mt-1`} />
                  )}
                </label>
              )
            })}
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={form.isPublished !== false} onChange={event => setForm({ ...form, isPublished: event.target.checked })} />
              Published on public pages
            </label>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
        <div className="flex gap-2 mt-5">
          <button disabled={busy} className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-lg px-4 py-2 text-sm font-semibold">{busy ? 'Saving…' : 'Save changes'}</button>
          {selected && <button type="button" onClick={() => { setSelected(null); setForm({ ...templates[collection], isPublished: true }); setError('') }} className="border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-sm">Cancel</button>}
        </div>
      </form>
    </div>
  )
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [busyOrder, setBusyOrder] = useState('')

  const loadOrders = useCallback(async () => setOrders(await apiRequest('/orders')), [])
  useEffect(() => {
    Promise.resolve()
      .then(loadOrders)
      .catch(requestError => setError(requestError.message))
  }, [loadOrders])

  const updateStatus = async (order, status) => {
    setBusyOrder(order._id)
    setError('')
    try {
      const updated = await apiRequest(`/orders/${order._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setOrders(current => current.map(item => item._id === updated._id ? updated : item))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyOrder('')
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
      <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">Medicine requests</h2>
      {error && <p role="alert" className="text-sm text-red-600 mb-3">{error}</p>}
      {!orders.length ? <p className="text-sm text-gray-500 py-5">No medicine requests received yet.</p> : (
        <div className="grid gap-4">
          {orders.map(order => (
            <article key={order._id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 grid lg:grid-cols-[1fr_auto] gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{order.medicine} × {order.quantity}</h3>
                  <span className="text-xs text-gray-500">{order.orderNumber}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{order.name} · {order.phone}</p>
                {order.notes && <p className="text-sm text-gray-500 mt-1">{order.notes}</p>}
                <p className="text-xs text-gray-400 mt-2">{new Date(order.createdAt).toLocaleString()}</p>
                {order.receiptUrl ? (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Payment receipt</p>
                    <a href={order.receiptUrl} target="_blank" rel="noopener noreferrer" className="inline-block">
                      <img
                        src={order.receiptUrl}
                        alt="Payment receipt"
                        className="h-32 w-auto rounded-lg object-cover border border-gray-200 dark:border-gray-700 hover:opacity-80 transition-opacity cursor-zoom-in"
                      />
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-2">⚠ No receipt uploaded</p>
                )}
              </div>
              <label className="text-xs text-gray-500">
                Status
                <select disabled={busyOrder === order._id} value={order.status} onChange={event => updateStatus(order, event.target.value)} className={`${inputClass} mt-1 min-w-40`}>
                  {orderStatuses.map(status => <option key={status}>{status}</option>)}
                </select>
              </label>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function ContactMessages() {
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')

  const loadMessages = useCallback(async () => setMessages(await apiRequest('/messages')), [])
  useEffect(() => {
    Promise.resolve()
      .then(loadMessages)
      .catch(requestError => setError(requestError.message))
  }, [loadMessages])

  const updateStatus = async (message, status) => {
    setError('')
    try {
      const updated = await apiRequest(`/messages/${message._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setMessages(current => current.map(item => item._id === updated._id ? updated : item))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
      <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">Contact messages</h2>
      {error && <p role="alert" className="text-sm text-red-600 mb-3">{error}</p>}
      {!messages.length ? <p className="text-sm text-gray-500 py-5">No contact messages received yet.</p> : (
        <div className="grid gap-4">
          {messages.map(message => (
            <article key={message._id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{message.subject || 'Website message'}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{message.name} · <a className="text-green-700 dark:text-green-400 hover:underline" href={`mailto:${message.email}`}>{message.email}</a></p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-3 whitespace-pre-wrap">{message.message}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(message.createdAt).toLocaleString()}</p>
                </div>
                <button onClick={() => updateStatus(message, message.status === 'New' ? 'Resolved' : 'New')} className={`h-fit rounded-lg px-3 py-2 text-sm font-medium ${message.status === 'New' ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                  {message.status === 'New' ? 'Mark resolved' : 'Reopen'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function Settings({ onSaved }) {
  const { settings } = useCms()
  const [form, setForm] = useState(settings)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const saveSettings = async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await apiRequest('/settings', { method: 'PUT', body: JSON.stringify({ values: form }) })
      await onSaved()
      setMessage('Site settings saved.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={saveSettings} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5 max-w-3xl">
      <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">Public site settings</h2>
      <p className="text-sm text-gray-500 mb-5">These values are used by the home, contact, and footer areas.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {Object.entries(form).map(([field, value]) => (
          <label key={field} className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
            {field.replace(/([A-Z])/g, ' $1')}
            {['tagline', 'heroTitle', 'heroDescription', 'address'].includes(field) ? (
              <textarea rows={field === 'heroDescription' ? 3 : 2} value={value} onChange={event => setForm({ ...form, [field]: event.target.value })} className={`${inputClass} mt-1`} />
            ) : (
              <input value={value} onChange={event => setForm({ ...form, [field]: event.target.value })} className={`${inputClass} mt-1`} />
            )}
          </label>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-red-600 mt-4">{error}</p>}
      {message && <p role="status" className="text-sm text-green-600 mt-4">{message}</p>}
      <button disabled={busy} className="mt-5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-lg px-4 py-2 text-sm font-semibold">{busy ? 'Saving…' : 'Save site settings'}</button>
    </form>
  )
}

function MedicineAlertBanner({ alerts, onOpenMedicine }) {
  const expired = alerts?.expired || []
  const outOfStock = alerts?.outOfStock || []
  const expiringSoon = alerts?.expiringSoon || []
  if (!expired.length && !outOfStock.length && !expiringSoon.length) return null

  return (
    <div className="grid gap-3 mb-6" role="status" aria-live="polite">
      {expired.length > 0 && (
        <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4">
          <div className="flex items-center gap-2 text-red-800 dark:text-red-300 font-semibold text-sm">
            <FaExclamationTriangle className="shrink-0" />
            <span>Expired Medicine Alert ({expired.length})</span>
          </div>
          <p className="text-xs text-red-700 dark:text-red-300/90 mt-1">
            The following medicine(s) have reached or passed their expiration date:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {expired.map(medicine => (
              <button
                key={`expired-${medicine._id}`}
                type="button"
                onClick={() => onOpenMedicine(medicine._id)}
                className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 border border-red-200 dark:border-red-800 px-3 py-1.5 text-xs font-medium text-red-800 dark:text-red-200 hover:bg-red-100/60 dark:hover:bg-red-900/40 transition-colors"
              >
                <span>{medicine.name}</span>
                <span className="text-red-600 dark:text-red-400">Exp: {medicine.expireDate}</span>
                <span className="underline">Review</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {outOfStock.length > 0 && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-4">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-semibold text-sm">
            <FaBell className="shrink-0" />
            <span>Out of Stock Alert ({outOfStock.length})</span>
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-300/90 mt-1">
            The following medicine(s) have finished from stock (0 remaining):
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {outOfStock.map(medicine => (
              <button
                key={`stock-${medicine._id}`}
                type="button"
                onClick={() => onOpenMedicine(medicine._id)}
                className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-800 px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-900/40 transition-colors"
              >
                <span>{medicine.name}</span>
                <span className="text-amber-700 dark:text-amber-400">Stock: {medicine.stockQuantity ?? 0}</span>
                <span className="underline">Restock</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {expiringSoon.length > 0 && (
        <div className="rounded-xl border border-yellow-200 dark:border-yellow-900/50 bg-yellow-50/70 dark:bg-yellow-950/30 px-4 py-3 text-xs text-yellow-900 dark:text-yellow-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Expiring within 30 days ({expiringSoon.length}):</strong>{' '}
            {expiringSoon.map(m => `${m.name} (${m.expireDate})`).join(', ')}
          </span>
          <button type="button" onClick={() => onOpenMedicine(expiringSoon[0]._id)} className="font-semibold underline">
            Inspect
          </button>
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'))
  const [section, setSection] = useState('overview')
  const [collection, setCollection] = useState('medicines')
  const [editTargetId, setEditTargetId] = useState('')
  const [username, setUsername] = useState('')
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const { refreshContent, loading, settings } = useCms()

  useEffect(() => {
    if (!token) return
    apiRequest('/auth/me')
      .then(result => setUsername(result.username))
      .catch(() => {
        localStorage.removeItem('adminToken')
        setToken('')
      })
  }, [token])

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await apiRequest('/admin/summary'))
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [])

  useEffect(() => {
    if (token) Promise.resolve().then(loadSummary)
  }, [token, loadSummary])

  const handleContentChanged = useCallback(async () => {
    await Promise.all([refreshContent(), loadSummary()])
  }, [refreshContent, loadSummary])

  const openMedicineForEdit = useCallback(medicineId => {
    setSection('medicines')
    setCollection('medicines')
    setEditTargetId(medicineId)
  }, [])

  const logout = () => {
    localStorage.removeItem('adminToken')
    setToken('')
  }

  if (!token) return <Login />
  if (!username || loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 text-gray-500">Loading dashboard…</div>
  }

  const alerts = summary?.medicineAlerts
  const criticalAlertCount = (alerts?.expired?.length || 0) + (alerts?.outOfStock?.length || 0)

  const sections = [
    { id: 'overview', label: 'Overview', icon: FaChartLine },
    { id: 'orders', label: 'Orders & tracking', icon: FaClipboardList },
    { id: 'messages', label: 'Contact messages', icon: FaClipboardList },
    ...collectionNames.map(name => ({
      id: name,
      label: collectionLabels[name],
      icon: FaBoxes,
      badge: name === 'medicines' ? criticalAlertCount : 0,
    })),
    { id: 'settings', label: 'Page settings', icon: FaCog },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <aside className="w-64 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 p-4 hidden md:flex md:flex-col">
        <a href="/" className="font-bold text-xl text-green-700 dark:text-green-400 px-3 py-2">Pharmacy Admin</a>
        <p className="text-xs text-gray-500 px-3 mb-5">{username}</p>
        <nav className="grid gap-1">
          {sections.map(({ id, label, icon: Icon, badge }) => (
            <button key={id} onClick={() => { setSection(id); if (collectionNames.includes(id)) setCollection(id) }} className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm text-left ${section === id ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              <span className="flex items-center gap-3"><Icon /> {label}</span>
              {badge > 0 && (
                <span className="rounded-full bg-red-600 text-white text-[11px] font-bold px-2 py-0.5">{badge}</span>
              )}
            </button>
          ))}
        </nav>
        <button onClick={logout} className="mt-auto flex items-center gap-3 px-3 py-2.5 text-sm text-gray-500 hover:text-red-600"><FaSignOutAlt /> Sign out</button>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 bg-white/95 dark:bg-gray-900/95 border-b border-gray-100 dark:border-gray-800 px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <select value={section} onChange={event => { setSection(event.target.value); if (collectionNames.includes(event.target.value)) setCollection(event.target.value) }} className="md:hidden rounded-lg border bg-white dark:bg-gray-800 px-2 py-2 text-sm">
              {sections.map(item => <option key={item.id} value={item.id}>{item.label}{item.badge ? ` (${item.badge})` : ''}</option>)}
            </select>
            <h1 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">{sections.find(item => item.id === section)?.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            {criticalAlertCount > 0 && (
              <button
                type="button"
                onClick={() => { setSection('medicines'); setCollection('medicines') }}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 px-3 py-1 text-xs font-semibold"
              >
                <FaBell size={11} /> {criticalAlertCount} medicine alert{criticalAlertCount === 1 ? '' : 's'}
              </button>
            )}
            <button onClick={logout} className="md:hidden text-sm text-red-600">Sign out</button>
          </div>
        </header>
        <div className="p-4 md:p-8">
          {error && <p role="alert" className="bg-red-50 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">{error}</p>}
          <MedicineAlertBanner alerts={alerts} onOpenMedicine={openMedicineForEdit} />
          {section === 'overview' && (
            <div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800"><p className="text-sm text-gray-500">All requests</p><p className="text-3xl font-bold mt-2">{summary?.orderCount ?? '—'}</p></div>
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800"><p className="text-sm text-gray-500">New messages</p><p className="text-3xl font-bold mt-2">{summary?.newMessageCount ?? '—'}</p></div>
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-red-100 dark:border-red-900/40"><p className="text-sm text-red-600 dark:text-red-400">Expired medicines</p><p className="text-3xl font-bold mt-2 text-red-600 dark:text-red-400">{alerts?.expired?.length ?? '—'}</p></div>
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-amber-100 dark:border-amber-900/40"><p className="text-sm text-amber-600 dark:text-amber-400">Out of stock</p><p className="text-3xl font-bold mt-2 text-amber-600 dark:text-amber-400">{alerts?.outOfStock?.length ?? '—'}</p></div>
                {Object.entries(collectionLabels).slice(0, 2).map(([key, label]) => <div key={key} className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800"><p className="text-sm text-gray-500">{label}</p><p className="text-3xl font-bold mt-2">{summary?.contentCounts?.[key] ?? '—'}</p></div>)}
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex justify-between items-center mb-4"><h2 className="font-semibold">Order activity</h2><button onClick={() => setSection('orders')} className="text-sm text-green-600 hover:underline">Manage orders</button></div>
                {summary ? <div className="flex flex-wrap gap-3">{orderStatuses.map(status => <span key={status} className="rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-sm">{status}: {summary.ordersByStatus[status] || 0}</span>)}</div> : <p className="text-sm text-gray-500">Loading activity…</p>}
              </div>
            </div>
          )}
          {section === 'orders' && <Orders />}
          {section === 'messages' && <ContactMessages />}
          {collectionNames.includes(section) && (
            <ContentManager
              key={collection}
              collection={collection}
              onContentChanged={handleContentChanged}
              editTargetId={collection === 'medicines' ? editTargetId : ''}
              onEditTargetHandled={() => setEditTargetId('')}
            />
          )}
          {section === 'settings' && <Settings key={JSON.stringify(settings)} onSaved={handleContentChanged} />}
        </div>
      </main>
    </div>
  )
}
