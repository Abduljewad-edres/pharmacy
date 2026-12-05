import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaArrowRight } from 'react-icons/fa'

export default function HealthTipCard({ tip }) {
  const { id, title, excerpt, image, date, category } = tip
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group bg-white dark:bg-white/[0.04] rounded-2xl overflow-hidden border border-gray-100 dark:border-white/8 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-shadow duration-300 flex flex-col"
    >
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 pill bg-emerald-500/90 text-white backdrop-blur-sm text-[10px]">
          {category}
        </span>
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        <span className="text-[11px] text-gray-400">
          {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-snug">{title}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed flex-1">{excerpt}</p>
        <Link
          to={`/health-advice/${id}`}
          className="mt-2 inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold group/link"
        >
          Read article
          <FaArrowRight size={9} className="group-hover/link:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  )
}
