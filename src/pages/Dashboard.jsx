import { useCallback, useEffect, useState } from 'react'
import { FaBoxes, FaClipboardList, FaCog, FaSignOutAlt, FaChartLine } from 'react-icons/fa'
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
  medicines: { name: '', category: '', description: '', availability: 'In Stock', price: 0, image: '' },
  categories: { name: '', icon: 'FaPills', count: 0 },
  promotions: { title: '', description: '', badge: '', badgeColor: 'green', image: '', expires: '' },
  services: { name: '', description: '', icon: 'FaPills', color: 'green' },
  testimonials: { name: '', rating: 5, text: '', avatar: '', role: '' },
  healthTips: { title: '', excerpt: '', content: '', image: '', date: new Date().toISOString().slice(0, 10), category: '' },
}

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

function ContentManager({ collection, onContentChanged }) {
  const [records, setRecords] = useState([])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(templates[collection])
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

  const editRecord = record => {
    setSelected(record)
    setForm({
      ...Object.fromEntries(Object.keys(templates[collection]).map(key => [key, record[key] ?? templates[collection][key]])),
      isPublished: record.isPublished !== false,
    })
  }

  const saveRecord = async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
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

  return (
    <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)] gap-6">
      <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg text-gray-900 dark:text-white">{collectionLabels[collection]}</h2>
          <button onClick={() => { setSelected(null); setForm({ ...templates[collection], isPublished: true }) }} className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-3 py-2 text-sm font-medium">Add new</button>
        </div>
        {records.length ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {records.map(record => (
              <div key={record._id} className="flex items-center justify-between gap-3 py-3">
                <button onClick={() => editRecord(record)} className="text-left min-w-0 flex-1">
                  <span className="block font-medium text-sm text-gray-900 dark:text-white truncate">{record.name || record.title}</span>
                  <span className="block text-xs text-gray-500 truncate">{record.category || record.description || record.badge || ''}</span>
                </button>
                <button onClick={() => deleteRecord(record)} className="text-xs text-red-600 hover:underline">Delete</button>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-gray-500 py-5">No records yet.</p>}
      </section>

      <form onSubmit={saveRecord} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5 h-fit">
        <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">{selected ? 'Edit record' : 'Create record'}</h2>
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
        {error && <p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
        <div className="flex gap-2 mt-5">
          <button disabled={busy} className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-lg px-4 py-2 text-sm font-semibold">{busy ? 'Saving…' : 'Save changes'}</button>
          {selected && <button type="button" onClick={() => { setSelected(null); setForm({ ...templates[collection], isPublished: true }) }} className="border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-sm">Cancel</button>}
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

export default function Dashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'))
  const [section, setSection] = useState('overview')
  const [collection, setCollection] = useState('medicines')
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
    if (token && section === 'overview') Promise.resolve().then(loadSummary)
  }, [token, section, loadSummary])

  const logout = () => {
    localStorage.removeItem('adminToken')
    setToken('')
  }

  if (!token) return <Login />
  if (!username || loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 text-gray-500">Loading dashboard…</div>
  }

  const sections = [
    { id: 'overview', label: 'Overview', icon: FaChartLine },
    { id: 'orders', label: 'Orders & tracking', icon: FaClipboardList },
    { id: 'messages', label: 'Contact messages', icon: FaClipboardList },
    ...collectionNames.map(name => ({ id: name, label: collectionLabels[name], icon: FaBoxes })),
    { id: 'settings', label: 'Page settings', icon: FaCog },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <aside className="w-64 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 p-4 hidden md:flex md:flex-col">
        <a href="/" className="font-bold text-xl text-green-700 dark:text-green-400 px-3 py-2">Pharmacy Admin</a>
        <p className="text-xs text-gray-500 px-3 mb-5">{username}</p>
        <nav className="grid gap-1">
          {sections.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { setSection(id); if (collectionNames.includes(id)) setCollection(id) }} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left ${section === id ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              <Icon /> {label}
            </button>
          ))}
        </nav>
        <button onClick={logout} className="mt-auto flex items-center gap-3 px-3 py-2.5 text-sm text-gray-500 hover:text-red-600"><FaSignOutAlt /> Sign out</button>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 bg-white/95 dark:bg-gray-900/95 border-b border-gray-100 dark:border-gray-800 px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <select value={section} onChange={event => { setSection(event.target.value); if (collectionNames.includes(event.target.value)) setCollection(event.target.value) }} className="md:hidden rounded-lg border bg-white dark:bg-gray-800 px-2 py-2 text-sm">
              {sections.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
            <h1 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">{sections.find(item => item.id === section)?.label}</h1>
          </div>
          <button onClick={logout} className="md:hidden text-sm text-red-600">Sign out</button>
        </header>
        <div className="p-4 md:p-8">
          {error && <p role="alert" className="bg-red-50 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">{error}</p>}
          {section === 'overview' && (
            <div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800"><p className="text-sm text-gray-500">All requests</p><p className="text-3xl font-bold mt-2">{summary?.orderCount ?? '—'}</p></div>
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800"><p className="text-sm text-gray-500">New messages</p><p className="text-3xl font-bold mt-2">{summary?.newMessageCount ?? '—'}</p></div>
                {Object.entries(collectionLabels).slice(0, 3).map(([key, label]) => <div key={key} className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800"><p className="text-sm text-gray-500">{label}</p><p className="text-3xl font-bold mt-2">{summary?.contentCounts?.[key] ?? '—'}</p></div>)}
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex justify-between items-center mb-4"><h2 className="font-semibold">Order activity</h2><button onClick={() => setSection('orders')} className="text-sm text-green-600 hover:underline">Manage orders</button></div>
                {summary ? <div className="flex flex-wrap gap-3">{orderStatuses.map(status => <span key={status} className="rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-sm">{status}: {summary.ordersByStatus[status] || 0}</span>)}</div> : <p className="text-sm text-gray-500">Loading activity…</p>}
              </div>
            </div>
          )}
          {section === 'orders' && <Orders />}
          {section === 'messages' && <ContactMessages />}
          {collectionNames.includes(section) && <ContentManager key={collection} collection={collection} onContentChanged={refreshContent} />}
          {section === 'settings' && <Settings key={JSON.stringify(settings)} onSaved={refreshContent} />}
        </div>
      </main>
    </div>
  )
}
