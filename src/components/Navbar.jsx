import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { FaBars, FaTimes, FaMoon, FaSun } from 'react-icons/fa'
import { useTheme } from '../context/ThemeContext'
import { useCms } from '../context/CmsContext'
import { motion, AnimatePresence } from 'framer-motion'

function PharmacyLogo() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="url(#logo-grad)" />
      <path d="M10 22 Q10 28 18 28 Q26 28 26 22 Z" fill="white" opacity="0.95" />
      <rect x="9" y="20" width="18" height="2.5" rx="1.25" fill="white" />
      <rect x="21" y="10" width="2.5" height="13" rx="1.25" fill="white" transform="rotate(20 22 16)" />
      <circle cx="24.5" cy="11" r="2" fill="white" opacity="0.9" />
      <path d="M15 22.5 Q16.5 20 18 22.5 Q19.5 25 21 22.5" stroke="#16a34a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10b981" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/medicines', label: 'Medicines' },
  { to: '/categories', label: 'Categories' },
  { to: '/health-advice', label: 'Health Advice' },
  { to: '/promotions', label: 'Promotions' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/dashboard', label: 'Dashboard' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { dark, toggle } = useTheme()
  const { settings } = useCms()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-[#080e14]/80 backdrop-blur-xl shadow-sm shadow-black/5 border-b border-gray-100/80 dark:border-white/5'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-[68px]">
        {/* Logo */}
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 group">
          <PharmacyLogo />
          <span className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {settings.pharmacyName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-0.5">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/70 dark:hover:bg-white/5'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggle}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
            aria-label="Toggle dark mode"
          >
            {dark ? <FaSun size={15} /> : <FaMoon size={15} />}
          </button>

          {/* CTA */}
          <Link
            to="/request"
            onClick={() => setOpen(false)}
            className="hidden sm:inline-flex items-center gap-1.5 btn-primary px-4 py-2 text-sm"
          >
            Order Medicine
          </Link>

          {/* Hamburger */}
          <button
            className="xl:hidden w-9 h-9 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
            onClick={() => setOpen(o => !o)}
            aria-label="Toggle menu"
          >
            {open ? <FaTimes size={16} /> : <FaBars size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="xl:hidden bg-white/95 dark:bg-[#0d1520]/95 backdrop-blur-xl border-t border-gray-100 dark:border-white/5 shadow-xl"
          >
            <nav className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 gap-1">
              {links.map(l => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="px-4 pb-4">
              <Link
                to="/request"
                onClick={() => setOpen(false)}
                className="btn-primary w-full py-3 text-sm"
              >
                Order Medicine
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
