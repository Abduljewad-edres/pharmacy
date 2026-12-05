import { motion } from 'framer-motion'
import { FaCheckCircle, FaExclamationCircle, FaWhatsapp } from 'react-icons/fa'
import { Link } from 'react-router-dom'

export default function MedicineCard({ medicine }) {
  const { name, category, description, availability, image, price } = medicine
  const inStock = availability === 'In Stock'

  const waMessage = encodeURIComponent(`Hello, I'd like to request: ${name}`)

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group bg-white dark:bg-white/[0.04] rounded-2xl border border-gray-100 dark:border-white/8 overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-shadow duration-300"
    >
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <span
          className={`absolute top-3 right-3 pill text-xs ${
            inStock
              ? 'bg-emerald-500/90 text-white'
              : 'bg-amber-400/90 text-amber-900'
          } backdrop-blur-sm`}
        >
          {inStock ? <FaCheckCircle size={9} /> : <FaExclamationCircle size={9} />}
          {availability}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1 gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
          {category}
        </span>
        <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-snug">{name}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed flex-1">{description}</p>

        {price > 0 && (
          <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {price.toLocaleString()}
            <span className="text-xs font-semibold ml-1 text-emerald-500/70">ETB</span>
          </p>
        )}

        <div className="mt-3 flex gap-2">
          <Link
            to="/request"
            className="flex-1 text-center btn-outline py-1.5 text-xs"
          >
            Request
          </Link>
          <a
            href={`https://wa.me/447000000000?text=${waMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 btn-primary px-3 py-1.5 text-xs flex-1"
          >
            <FaWhatsapp size={12} /> WhatsApp
          </a>
        </div>
      </div>
    </motion.div>
  )
}
