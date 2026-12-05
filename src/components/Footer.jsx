import { Link } from 'react-router-dom'
import { useCms } from '../context/CmsContext'
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaWhatsapp, FaFacebook, FaInstagram, FaTwitter, FaClock, FaArrowRight } from 'react-icons/fa'

function PharmacyLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="url(#fl-grad)" />
      <path d="M10 22 Q10 28 18 28 Q26 28 26 22 Z" fill="white" opacity="0.95" />
      <rect x="9" y="20" width="18" height="2.5" rx="1.25" fill="white" />
      <rect x="21" y="10" width="2.5" height="13" rx="1.25" fill="white" transform="rotate(20 22 16)" />
      <circle cx="24.5" cy="11" r="2" fill="white" opacity="0.9" />
      <path d="M15 22.5 Q16.5 20 18 22.5 Q19.5 25 21 22.5" stroke="#16a34a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <defs>
        <linearGradient id="fl-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10b981" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const quickLinks = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/services', 'Services'],
  ['/medicines', 'Find Medicines'],
  ['/health-advice', 'Health Advice'],
  ['/promotions', 'Promotions'],
  ['/faq', 'FAQ'],
  ['/contact', 'Contact'],
]

const hours = [
  ['Mon – Fri', '8:00 – 20:00', false],
  ['Saturday', '9:00 – 18:00', false],
  ['Sunday', '10:00 – 16:00', false],
  ['Bank Holidays', '10:00 – 14:00', true],
]

export default function Footer() {
  const { settings } = useCms()

  return (
    <footer className="bg-[#060d14] text-gray-400 relative overflow-hidden">
      {/* Top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5 mb-4">
            <PharmacyLogo />
            <span className="font-bold text-xl text-white">{settings.pharmacyName}</span>
          </div>
          <p className="text-sm leading-relaxed mb-6 text-gray-500">{settings.tagline}</p>
          <div className="flex gap-2">
            {[
              { Icon: FaFacebook, label: 'Facebook', hover: 'hover:bg-blue-500' },
              { Icon: FaInstagram, label: 'Instagram', hover: 'hover:bg-pink-500' },
              { Icon: FaTwitter, label: 'Twitter', hover: 'hover:bg-sky-500' },
              { Icon: FaWhatsapp, label: 'WhatsApp', hover: 'hover:bg-emerald-500' },
            ].map(({ Icon, label, hover }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className={`w-9 h-9 rounded-xl bg-white/5 ${hover} flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200`}
              >
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Quick Links</h3>
          <ul className="space-y-2">
            {quickLinks.map(([to, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-400 transition-colors group"
                >
                  <FaArrowRight size={9} className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Opening Hours */}
        <div>
          <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider flex items-center gap-2">
            <FaClock size={13} className="text-emerald-400" /> Hours
          </h3>
          <ul className="space-y-3">
            {hours.map(([day, time, special]) => (
              <li key={day} className="flex justify-between items-center text-sm">
                <span className="text-gray-500">{day}</span>
                <span className={`font-medium tabular-nums ${special ? 'text-amber-400' : 'text-emerald-400'}`}>{time}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Contact</h3>
          <ul className="space-y-3.5 text-sm">
            <li className="flex items-start gap-3">
              <FaMapMarkerAlt className="text-emerald-400 mt-0.5 shrink-0" size={14} />
              <span className="text-gray-500">{settings.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <FaPhone className="text-emerald-400 shrink-0" size={13} />
              <a href={`tel:${settings.phone}`} className="text-gray-400 hover:text-emerald-400 transition-colors">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <FaEnvelope className="text-emerald-400 shrink-0" size={13} />
              <a href={`mailto:${settings.email}`} className="text-gray-400 hover:text-emerald-400 transition-colors truncate">
                {settings.email}
              </a>
            </li>
          </ul>
          <a
            href={`https://wa.me/${settings.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors shadow-lg shadow-emerald-500/20"
          >
            <FaWhatsapp size={13} /> Chat on WhatsApp
          </a>
        </div>
      </div>

      {/* Bottom bar */}
        <div className="px-4 sm:px-6 py-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
        <span>© {new Date().getFullYear()} {settings.pharmacyName}. All rights reserved.</span>
        <div className="flex gap-4">
          <Link to="/faq" className="hover:text-emerald-400 transition-colors">Privacy</Link>
          <Link to="/faq" className="hover:text-emerald-400 transition-colors">Terms</Link>
          <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">Admin</Link>
        </div>
      </div>
    </footer>
  )
}
