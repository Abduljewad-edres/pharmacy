import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import HealthTipCard from '../components/HealthTipCard'
import { useCms } from '../context/CmsContext'

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

export function HealthAdviceArticle() {
  const { data } = useCms()
  const { healthTips } = data
  const { id } = useParams()
  const article = healthTips.find(t => String(t.id) === id)

  if (!article) return (
    <div className="pt-24 text-center py-20">
      <p className="text-4xl mb-3">📄</p>
      <p className="text-gray-500 dark:text-gray-400">Article not found.</p>
      <Link to="/health-advice" className="mt-4 inline-block text-green-600 hover:underline text-sm">← Back to Health Advice</Link>
    </div>
  )

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-3xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/health-advice" className="hover:text-white">Health Advice</Link> / <span>{article.title}</span>
          </nav>
          <span className="text-xs font-medium bg-white/20 px-2.5 py-1 rounded-full mb-3 inline-block">{article.category}</span>
          <h1 className="text-3xl font-bold mb-2">{article.title}</h1>
          <p className="text-green-100 text-sm">{new Date(article.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
      </section>
      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-3xl mx-auto px-4">
          <img src={article.image} alt={article.title} className="w-full rounded-2xl mb-8 shadow" />
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-base">{article.content}</p>
          <div className="mt-8 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-sm text-gray-600 dark:text-gray-400">
            <strong className="text-green-700 dark:text-green-400">Note:</strong> This information is for educational purposes only. Always consult a qualified healthcare professional for medical advice.
          </div>
          <Link to="/health-advice" className="mt-6 inline-block text-green-600 dark:text-green-400 text-sm font-medium hover:underline">
            ← Back to Health Advice
          </Link>
        </div>
      </section>
    </div>
  )
}

export default function HealthAdvice() {
  const { data, settings } = useCms()
  const { healthTips } = data
  const [activeCategory, setActiveCategory] = useState('All')
  const allCategories = ['All', ...new Set(healthTips.map(t => t.category))]
  const filtered = activeCategory === 'All' ? healthTips : healthTips.filter(t => t.category === activeCategory)

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> / <span>Health Advice</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">{settings.healthAdviceTitle}</h1>
          <p className="text-green-100 max-w-xl">{settings.healthAdviceDescription}</p>
        </div>
      </section>

      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap gap-2 mb-8">
            {allCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-green-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((tip, i) => (
              <motion.div key={tip.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.06 }}>
                <HealthTipCard tip={tip} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
