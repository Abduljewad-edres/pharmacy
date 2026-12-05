import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FaUpload, FaCheckCircle, FaArrowRight, FaPills } from 'react-icons/fa'
import { apiRequest } from '../lib/api'
import { useCms } from '../context/CmsContext'

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }

export default function RequestMedicine() {
  const { settings } = useCms()
  const [form, setForm] = useState({ name: '', phone: '', medicine: '', quantity: '1', notes: '', receipt: null })
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('phone', form.phone)
      fd.append('medicine', form.medicine)
      fd.append('quantity', String(Number(form.quantity)))
      fd.append('notes', form.notes)
      if (form.receipt) fd.append('receipt', form.receipt)
      const savedOrder = await apiRequest('/orders', { method: 'POST', body: fd })
      setOrder(savedOrder)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-[68px] min-h-screen bg-slate-50 dark:bg-[#080e14]">

      {/* Hero */}
      <section className="relative bg-[#060d14] py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(16,185,129,0.15),transparent)]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link to="/" className="hover:text-emerald-400 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-gray-300">Request Medicine</span>
          </nav>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 flex items-center justify-center">
              <FaPills className="text-emerald-400 text-2xl" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold text-white">{settings.requestTitle}</h1>
              <p className="text-gray-400 mt-1">{settings.requestDescription}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-xl mx-auto px-4 sm:px-6">
          {order ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="bg-white dark:bg-white/[0.04] rounded-3xl border border-gray-100 dark:border-white/8 p-10 text-center shadow-xl shadow-emerald-500/5"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
                <FaCheckCircle className="text-emerald-500 text-4xl" />
              </div>
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-3">Request Received!</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4">Save your tracking reference to check your request status:</p>
              <div className="inline-block bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl px-6 py-3 mb-8">
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 text-lg">{order.orderNumber}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                  className="btn-primary px-5 py-2.5 text-sm"
                >
                  Track Order <FaArrowRight size={11} />
                </Link>
                <button
                  onClick={() => setOrder(null)}
                  className="btn-outline px-5 py-2.5 text-sm"
                >
                  Make Another Request
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <div className="bg-white dark:bg-white/[0.04] rounded-3xl border border-gray-100 dark:border-white/8 p-8 shadow-xl shadow-black/5">
                <h2 className="font-extrabold text-gray-900 dark:text-white text-xl mb-6">Medicine Request Form</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required type="text" value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="input-base"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required type="tel" value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      className="input-base"
                      placeholder="+251 9 00 000 000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Medicine Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required type="text" value={form.medicine}
                      onChange={e => setForm({ ...form, medicine: e.target.value })}
                      className="input-base"
                      placeholder="e.g. Paracetamol 500mg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Quantity</label>
                    <input
                      type="number" min="1" max="100" value={form.quantity}
                      onChange={e => setForm({ ...form, quantity: e.target.value })}
                      className="input-base"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Additional Notes</label>
                    <textarea
                      rows={3} value={form.notes}
                      onChange={e => setForm({ ...form, notes: e.target.value })}
                      className="input-base resize-none"
                      placeholder="Any specific strength, brand, or notes..."
                    />
                  </div>

                  {/* Receipt upload */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Payment Receipt <span className="text-red-500">*</span>
                      <span className="font-normal text-gray-400 ml-1">(proof of payment)</span>
                    </label>
                    <label className="flex flex-col items-center justify-center gap-3 w-full border-2 border-dashed border-gray-200 dark:border-white/10 hover:border-emerald-400 dark:hover:border-emerald-500/50 rounded-2xl py-8 px-4 cursor-pointer transition-colors group bg-gray-50/50 dark:bg-white/[0.02]">
                      <input
                        required
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={e => setForm({ ...form, receipt: e.target.files?.[0] || null })}
                      />
                      {form.receipt ? (
                        <>
                          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center">
                            <FaCheckCircle className="text-emerald-500 text-xl" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{form.receipt.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{(form.receipt.size / 1024).toFixed(0)} KB — Click to change</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 transition-colors">
                            <FaUpload className="text-gray-400 group-hover:text-emerald-500 transition-colors text-xl" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Click to upload receipt</p>
                            <p className="text-xs text-gray-400 mt-0.5">JPEG, PNG, WebP or GIF — max 5 MB</p>
                          </div>
                        </>
                      )}
                    </label>
                  </div>

                  {error && (
                    <div role="alert" className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-xl px-4 py-3">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Submitting...
                      </span>
                    ) : (
                      <>Submit Request <FaArrowRight size={12} /></>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  )
}
