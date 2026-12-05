import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { apiRequest } from '../lib/api'

const statuses = ['Received', 'Confirmed', 'Processing', 'Ready', 'Completed', 'Cancelled']

export default function TrackOrder() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({
    orderNumber: searchParams.get('orderNumber') || '',
    phone: '',
  })
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')
    setOrder(null)
    const query = new URLSearchParams(form)
    try {
      setOrder(await apiRequest(`/orders/track?${query.toString()}`))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div className="pt-16 min-h-[70vh] bg-gray-50 dark:bg-gray-950">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-14">
        <div className="max-w-3xl mx-auto px-4">
          <Link to="/" className="text-sm text-green-100 hover:text-white">Home</Link>
          <h1 className="text-4xl font-bold mt-3">Track a Medicine Request</h1>
          <p className="text-green-100 mt-2">Enter the reference number and phone number used when submitting your request.</p>
        </div>
      </section>
      <section className="max-w-3xl mx-auto px-4 py-10">
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Order reference
            <input required value={form.orderNumber} onChange={event => setForm({ ...form, orderNumber: event.target.value })} placeholder="PH-..." className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2.5" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Phone number
            <input required type="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2.5" />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 font-semibold">Check status</button>
        </form>

        {order && (
          <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex flex-wrap justify-between gap-2 items-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Reference</p>
                <p className="font-bold text-gray-900 dark:text-white">{order.orderNumber}</p>
              </div>
              <span className="rounded-full bg-green-100 text-green-800 px-3 py-1 text-sm font-semibold">{order.status}</span>
            </div>
            <ol className="mt-6 grid gap-3">
              {order.statusHistory.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-3 text-sm">
                  <span className={`font-medium ${statuses.includes(entry.status) ? 'text-gray-800 dark:text-gray-200' : 'text-gray-500'}`}>{entry.status}</span>
                  <time className="text-gray-500 dark:text-gray-400">{new Date(entry.changedAt).toLocaleString()}</time>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </div>
  )
}
