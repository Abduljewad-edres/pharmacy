import { FaStar, FaQuoteRight } from 'react-icons/fa'

export default function TestimonialCard({ testimonial }) {
  const { name, rating, text, avatar, role } = testimonial
  return (
    <div className="group relative bg-white dark:bg-white/[0.04] rounded-2xl p-6 border border-gray-100 dark:border-white/8 shadow-sm hover:shadow-lg hover:shadow-emerald-500/8 transition-all duration-300 flex flex-col gap-4 overflow-hidden">
      {/* Decorative quote */}
      <FaQuoteRight className="absolute top-4 right-4 text-5xl text-emerald-100 dark:text-emerald-500/10 group-hover:text-emerald-200 dark:group-hover:text-emerald-500/20 transition-colors" />

      {/* Stars */}
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <FaStar
            key={i}
            size={13}
            className={i < rating ? 'text-amber-400' : 'text-gray-200 dark:text-white/10'}
          />
        ))}
      </div>

      <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed flex-1 relative z-10">
        "{text}"
      </p>

      <div className="flex items-center gap-3 pt-2 border-t border-gray-50 dark:border-white/5">
        <img
          src={avatar}
          alt={name}
          className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-100 dark:ring-emerald-500/20"
        />
        <div>
          <p className="font-bold text-gray-900 dark:text-white text-sm">{name}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{role}</p>
        </div>
      </div>
    </div>
  )
}
