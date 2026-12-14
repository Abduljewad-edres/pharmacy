import { motion } from 'framer-motion'
import { FaBoxes, FaCalendarAlt, FaCheckCircle, FaExclamationCircle, FaIndustry, FaPrescriptionBottleAlt, FaTimesCircle, FaWhatsapp } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { useCms } from '../context/CmsContext'

function formatDisplayDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '—'
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function MedicineCard({ medicine }) {
  const { settings } = useCms()
  const {
    name,
    category,
    dosage,
    manufacturer,
    batchNumber,
    description,
    availability,
    stockQuantity,
    producedDate,
    expireDate,
    prescriptionRequired,
    image,
    price,
  } = medicine

  const today = new Date().toISOString().slice(0, 10)
  const isExpired = Boolean(expireDate && expireDate <= today)
  const hasStockCount = typeof stockQuantity === 'number'
  const isOutOfStock = (hasStockCount && stockQuantity <= 0) || availability === 'Out of Stock'
  const isLimited = !isOutOfStock && (availability === 'Limited Stock' || (hasStockCount && stockQuantity <= 5))

  let statusLabel = availability || 'In Stock'
  let badgeClass = 'bg-emerald-500/90 text-white'
  let StatusIcon = FaCheckCircle

  if (isExpired) {
    statusLabel = 'Expired'
    badgeClass = 'bg-red-600/95 text-white'
    StatusIcon = FaTimesCircle
  } else if (isOutOfStock) {
    statusLabel = 'Out of Stock'
    badgeClass = 'bg-red-500/90 text-white'
    StatusIcon = FaTimesCircle
  } else if (isLimited) {
    statusLabel = 'Limited Stock'
    badgeClass = 'bg-amber-400/90 text-amber-950'
    StatusIcon = FaExclamationCircle
  }

  const whatsappNumber = (settings?.whatsappNumber || '447000000000').replace(/\D/g, '')
  const waMessage = encodeURIComponent(`Hello, I'd like to request: ${name}`)
  const unavailable = isExpired || isOutOfStock

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group bg-white dark:bg-white/[0.04] rounded-2xl border border-gray-100 dark:border-white/8 overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-shadow duration-300"
    >
      <div className="relative overflow-hidden">
        <img
          src={image || `https://placehold.co/300x200/16a34a/ffffff?text=${encodeURIComponent(name)}`}
          alt={name}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <span className={`absolute top-3 right-3 pill text-xs ${badgeClass} backdrop-blur-sm`}>
          <StatusIcon size={9} />
          {statusLabel}
        </span>
        {typeof prescriptionRequired === 'boolean' && (
          <span
            className={`absolute top-3 left-3 pill text-[10px] backdrop-blur-sm ${
              prescriptionRequired
                ? 'bg-slate-900/80 text-white'
                : 'bg-white/90 text-slate-800'
            }`}
          >
            {prescriptionRequired ? 'Rx Required' : 'OTC'}
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
            {category}
          </span>
          {batchNumber && (
            <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500">
              #{batchNumber}
            </span>
          )}
        </div>

        <div>
          <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-snug">{name}</h3>
          {dosage && (
            <p className="text-[11px] font-medium text-gray-600 dark:text-gray-300 mt-0.5 flex items-center gap-1">
              <FaPrescriptionBottleAlt size={10} className="text-emerald-500 shrink-0" />
              {dosage}
            </p>
          )}
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed flex-1">{description}</p>

        <dl className="grid grid-cols-1 gap-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/8 p-2.5 text-[11px]">
          {manufacturer && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <FaIndustry size={10} className="shrink-0" /> Manufacturer
              </dt>
              <dd className="font-medium text-gray-800 dark:text-gray-200 text-right truncate">{manufacturer}</dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <dt className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <FaBoxes size={10} className="shrink-0" /> Stock
            </dt>
            <dd className={`font-semibold ${isOutOfStock ? 'text-red-600 dark:text-red-400' : 'text-gray-800 dark:text-gray-200'}`}>
              {hasStockCount ? `${stockQuantity} units` : statusLabel}
            </dd>
          </div>
          {producedDate && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <FaCalendarAlt size={10} className="shrink-0" /> Produced
              </dt>
              <dd className="font-medium text-gray-800 dark:text-gray-200">{formatDisplayDate(producedDate)}</dd>
            </div>
          )}
          {expireDate && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <FaCalendarAlt size={10} className="shrink-0" /> Expires
              </dt>
              <dd className={`font-semibold ${isExpired ? 'text-red-600 dark:text-red-400' : 'text-gray-800 dark:text-gray-200'}`}>
                {formatDisplayDate(expireDate)}{isExpired ? ' (Expired)' : ''}
              </dd>
            </div>
          )}
        </dl>

        {price > 0 && (
          <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {price.toLocaleString()}
            <span className="text-xs font-semibold ml-1 text-emerald-500/70">ETB</span>
          </p>
        )}

        <div className="mt-1 flex gap-2">
          {unavailable ? (
            <span className="flex-1 text-center rounded-xl border border-gray-200 dark:border-white/10 py-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 cursor-not-allowed">
              {isExpired ? 'Expired' : 'Out of Stock'}
            </span>
          ) : (
            <Link
              to="/request"
              className="flex-1 text-center btn-outline py-1.5 text-xs"
            >
              Request
            </Link>
          )}
          <a
            href={`https://wa.me/${whatsappNumber}?text=${waMessage}`}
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
