import { motion } from 'framer-motion'
import { FaClock } from 'react-icons/fa'

const badgeColors = {
  green: 'bg-emerald-500',
  blue: 'bg-blue-500',
  pink: 'bg-pink-500',
  yellow: 'bg-amber-400 text-amber-900',
  orange: 'bg-orange-500',
  purple: 'bg-purple-500',
}

export default function PromotionCard({ promo }) {
  const { title, description, badge, badgeColor, image, expires } = promo
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group bg-white dark:bg-white/[0.04] rounded-2xl overflow-hidden border border-gray-100 dark:border-white/8 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-shadow duration-300 flex flex-col"
    >
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <span className={`absolute top-3 left-3 pill ${badgeColors[badgeColor] || 'bg-emerald-500'} text-white text-[11px] shadow-lg`}>
          {badge}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1 gap-2">
        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-snug">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed flex-1">{description}</p>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2 pt-3 border-t border-gray-50 dark:border-white/5">
          <FaClock size={11} className="text-amber-400" />
          Expires {new Date(expires).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>
    </motion.div>
  )
}
