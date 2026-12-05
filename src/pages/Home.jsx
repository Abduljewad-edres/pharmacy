import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import {
  FaFilePrescription, FaTruck, FaUserMd, FaHeartbeat,
  FaSyringe, FaFlask, FaPhone, FaMapMarkerAlt, FaWhatsapp,
  FaArrowRight, FaCheckCircle, FaShieldAlt, FaClock, FaStar,
} from 'react-icons/fa'
import MedicineCard from '../components/MedicineCard'
import TestimonialCard from '../components/TestimonialCard'
import HealthTipCard from '../components/HealthTipCard'
import { useCms } from '../context/CmsContext'

const stats = [
  { value: 15, suffix: '+', label: 'Years Experience', icon: FaClock },
  { value: 8000, suffix: '+', label: 'Happy Customers', icon: FaStar },
  { value: 5000, suffix: '+', label: 'Medicines', icon: FaFlask },
  { value: 24, suffix: '/7', label: 'Support', icon: FaHeartbeat },
]

const heroServices = [
  { icon: FaFilePrescription, label: 'Prescriptions', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { icon: FaTruck, label: 'Home Delivery', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { icon: FaUserMd, label: 'Consultation', color: 'text-teal-400', bg: 'bg-teal-500/10' },
  { icon: FaHeartbeat, label: 'BP Check', color: 'text-red-400', bg: 'bg-red-500/10' },
  { icon: FaSyringe, label: 'Vaccination', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { icon: FaFlask, label: 'Lab Services', color: 'text-amber-400', bg: 'bg-amber-500/10' },
]

const whyUs = [
  { icon: FaShieldAlt, text: 'Certified Pharmacists' },
  { icon: FaCheckCircle, text: 'Genuine Medicines' },
  { icon: FaStar, text: 'Affordable Prices' },
  { icon: FaTruck, text: 'Fast Delivery' },
  { icon: FaPhone, text: '24/7 Support' },
  { icon: FaHeartbeat, text: 'Professional Care' },
]

function AnimatedCounter({ value, suffix }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = Math.ceil(value / (1500 / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= value) { setCount(value); clearInterval(timer) }
      else setCount(start)
    }, 16)
    return () => clearInterval(timer)
  }, [inView, value])

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.07 } } }

export default function Home() {
  const { data, settings } = useCms()
  const { medicines, testimonials, healthTips } = data

  return (
    <div className="pt-[68px]">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#060d14]">
        {/* Background layers */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(16,185,129,0.18),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_60%,rgba(13,148,136,0.12),transparent)]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '60px 60px'}} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-32 w-full grid md:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
              <span className="inline-flex items-center gap-2 pill bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Your Trusted Community Pharmacy
              </span>
            </motion.div>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="text-5xl md:text-6xl font-extrabold text-white leading-[1.1] mb-6"
            >
              {settings.heroTitle.split(' ').slice(0, 3).join(' ')}{' '}
              <span className="text-gradient">{settings.heroTitle.split(' ').slice(3).join(' ')}</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-gray-400 text-lg leading-relaxed mb-10 max-w-lg"
            >
              {settings.heroDescription}
            </motion.p>
            <motion.div variants={fadeUp} transition={{ duration: 0.65 }} className="flex flex-wrap gap-3">
              <Link to="/medicines" className="btn-primary px-6 py-3 text-sm">
                Find Medicines <FaArrowRight size={12} />
              </Link>
              <Link to="/request" className="btn-ghost px-6 py-3 text-sm">
                Order Now
              </Link>
            </motion.div>

            {/* Quick stats row */}
            <motion.div variants={fadeUp} transition={{ duration: 0.7 }} className="flex gap-8 mt-12 pt-8 border-t border-white/5">
              {stats.slice(0, 3).map(s => (
                <div key={s.label}>
                  <div className="text-2xl font-extrabold text-white">
                    <AnimatedCounter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right — service chips */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden md:grid grid-cols-2 gap-3"
          >
            {heroServices.map(({ icon: Icon, label, color, bg }) => (
              <div
                key={label}
                className="glass rounded-2xl p-5 flex items-center gap-4 hover:border-emerald-500/30 transition-colors"
              >
                <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`text-xl ${color}`} />
                </div>
                <span className="text-sm font-semibold text-white/80">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Emergency bar ────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-red-600 to-rose-500 text-white py-3.5">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-center gap-6 text-sm font-medium">
          <a href={`tel:${settings.phone}`} className="flex items-center gap-2 hover:text-red-100 transition-colors">
            <FaPhone size={12} /> {settings.phone}
          </a>
          <span className="hidden sm:block opacity-30">|</span>
          <a href="/contact" className="flex items-center gap-2 hover:text-red-100 transition-colors">
            <FaMapMarkerAlt size={12} /> {settings.address}
          </a>
          <span className="hidden sm:block opacity-30">|</span>
          <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-red-100 transition-colors">
            <FaWhatsapp size={14} /> WhatsApp
          </a>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-[#080e14] section-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => {
              const Icon = s.icon
              return (
                <motion.div
                  key={s.label}
                  initial="hidden" whileInView="visible" viewport={{ once: true }}
                  variants={fadeUp} transition={{ delay: i * 0.07, duration: 0.5 }}
                  className="text-center group"
                >
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 items-center justify-center mb-3 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20 transition-colors">
                    <Icon className="text-emerald-600 dark:text-emerald-400 text-xl" />
                  </div>
                  <div className="text-3xl font-extrabold text-gray-900 dark:text-white">
                    <AnimatedCounter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="text-sm text-gray-500 mt-1">{s.label}</div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Services grid ─────────────────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-[#0a1220] section-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <span className="pill bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-3">What We Offer</span>
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mt-2">Our Services</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl mx-auto">Everything you need for your health, all in one place</p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            {heroServices.map(({ icon: Icon, label, color, bg }) => (
              <motion.div
                key={label}
                variants={fadeUp}
                className="group flex flex-col items-center gap-3 p-5 bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5 hover:border-emerald-200 dark:hover:border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/8 transition-all duration-300 cursor-default"
              >
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`text-2xl ${color}`} />
                </div>
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 text-center leading-tight">{label}</span>
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-8">
            <Link to="/services" className="btn-outline px-5 py-2.5 text-sm">
              View all services <FaArrowRight size={11} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Featured Medicines ────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-[#080e14] section-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="flex items-end justify-between mb-10">
            <div>
              <span className="pill bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">Medicine Catalogue</span>
              <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mt-1">Featured Medicines</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Popular and frequently requested medicines</p>
            </div>
            <Link to="/medicines" className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:gap-3 transition-all">
              View all <FaArrowRight size={11} />
            </Link>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5"
          >
            {medicines.slice(0, 8).map(m => (
              <motion.div key={m.id} variants={fadeUp}>
                <MedicineCard medicine={m} />
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-8 sm:hidden">
            <Link to="/medicines" className="btn-outline px-5 py-2.5 text-sm">
              View all medicines <FaArrowRight size={11} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ─────────────────────────────────────── */}
      <section className="py-20 relative overflow-hidden bg-[#060d14]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,rgba(16,185,129,0.12),transparent)]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-16 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <span className="pill bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">Why Us</span>
            <h2 className="text-4xl font-extrabold text-white mt-2 mb-4 leading-tight">
              Why Choose <span className="text-gradient">{settings.pharmacyName}?</span>
            </h2>
            <p className="text-gray-400 mb-8 leading-relaxed max-w-md">
              We're more than a pharmacy — we're your health partners. Our team of certified pharmacists is here to support you every step of the way.
            </p>
            <Link to="/about" className="btn-primary px-6 py-3 text-sm">
              Learn About Us <FaArrowRight size={11} />
            </Link>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid grid-cols-2 gap-3"
          >
            {whyUs.map(({ icon: Icon, text }) => (
              <motion.div
                key={text}
                variants={fadeUp}
                className="glass rounded-2xl px-4 py-4 flex items-center gap-3 hover:border-emerald-500/30 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0">
                  <Icon className="text-emerald-400" size={14} />
                </div>
                <span className="text-sm font-semibold text-white/80">{text}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-[#0a1220] section-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <span className="pill bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">Testimonials</span>
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mt-2">What Our Customers Say</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3">Real stories from people we've helped</p>
          </motion.div>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {testimonials.slice(0, 6).map(t => (
              <motion.div key={t.id} variants={fadeUp}>
                <TestimonialCard testimonial={t} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Health Tips ──────────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-[#080e14] section-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="flex items-end justify-between mb-10">
            <div>
              <span className="pill bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">Expert Advice</span>
              <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mt-1">Health Tips</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">From our qualified pharmacists</p>
            </div>
            <Link to="/health-advice" className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:gap-3 transition-all">
              View all <FaArrowRight size={11} />
            </Link>
          </motion.div>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {healthTips.slice(0, 4).map(tip => (
              <motion.div key={tip.id} variants={fadeUp}>
                <HealthTipCard tip={tip} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Hours + Contact ───────────────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-[#0a1220] section-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid sm:grid-cols-2 gap-6">
          {/* Hours */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="bg-white dark:bg-white/[0.03] rounded-3xl border border-gray-100 dark:border-white/8 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                <FaClock className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Opening Hours</h3>
            </div>
            <ul className="space-y-3">
              {[['Mon – Fri', '8:00 AM – 8:00 PM', false], ['Saturday', '9:00 AM – 6:00 PM', false], ['Sunday', '10:00 AM – 4:00 PM', false], ['Bank Holidays', '10:00 AM – 2:00 PM', true]].map(([day, hrs, special]) => (
                <li key={day} className="flex justify-between items-center py-2.5 border-b border-gray-50 dark:border-white/5 last:border-0">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{day}</span>
                  <span className={`text-sm font-bold tabular-nums ${special ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'}`}>{hrs}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact cards */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: 0.1 }}
            className="flex flex-col gap-4 justify-center"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Get in Touch</h3>
            <a href={`tel:${settings.phone}`}
              className="flex items-center gap-4 bg-emerald-600 hover:bg-emerald-500 text-white p-5 rounded-2xl transition-all group shadow-lg shadow-emerald-500/20">
              <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <FaPhone />
              </div>
              <div>
                <div className="font-bold">Call Us Now</div>
                <div className="text-sm text-emerald-100">{settings.phone}</div>
              </div>
              <FaArrowRight className="ml-auto opacity-60" />
            </a>
            <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-4 bg-[#25D366] hover:bg-[#22c55e] text-white p-5 rounded-2xl transition-all group shadow-lg shadow-green-500/20">
              <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <FaWhatsapp size={18} />
              </div>
              <div>
                <div className="font-bold">WhatsApp Us</div>
                <div className="text-sm text-green-100">Quick reply guaranteed</div>
              </div>
              <FaArrowRight className="ml-auto opacity-60" />
            </a>
            <Link to="/contact"
              className="flex items-center gap-4 bg-white dark:bg-white/[0.04] border border-gray-100 dark:border-white/8 hover:border-emerald-200 dark:hover:border-emerald-500/20 text-gray-700 dark:text-gray-200 p-5 rounded-2xl transition-all group">
              <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <FaMapMarkerAlt className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <div className="font-bold">Find Us</div>
                <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[200px]">{settings.address}</div>
              </div>
              <FaArrowRight className="ml-auto opacity-30 group-hover:opacity-60 transition-opacity" />
            </Link>
          </motion.div>
        </div>
      </section>

    </div>
  )
}
