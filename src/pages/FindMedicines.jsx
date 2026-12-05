import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FaSearch, FaTimes } from 'react-icons/fa'
import MedicineCard from '../components/MedicineCard'
import { useCms } from '../context/CmsContext'

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

export default function FindMedicines() {
  const { data, settings } = useCms()
  const { medicines, categories } = data
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const allCategories = ['All', ...categories.map(c => c.name)]

  const filtered = useMemo(() => {
    return medicines.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.description.toLowerCase().includes(search.toLowerCase())
      const matchCat = activeCategory === 'All' || m.category === activeCategory
      return matchSearch && matchCat
    })
  }, [search, activeCategory, medicines])

  return (
    <div className="pt-16">
      {/* Header */}
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <a href="/" className="hover:text-white">Home</a> / <span>Find Medicines</span>
          </nav>
          <h1 className="text-4xl font-bold mb-4">{settings.medicinesTitle}</h1>
          {/* Search */}
          <div className="relative max-w-xl">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search medicine name or description..."
              className="w-full pl-11 pr-10 py-3 rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="py-10 bg-white dark:bg-gray-950 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            {allCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Showing {filtered.length} of {medicines.length} medicines
          </p>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filtered.map((m, i) => (
                <motion.div key={m.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.03 }}>
                  <MedicineCard medicine={m} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-4xl mb-3">💊</p>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No medicines found.</p>
              <p className="text-gray-400 text-sm mt-1">Try a different search or category.</p>
              <button onClick={() => { setSearch(''); setActiveCategory('All') }} className="mt-4 text-green-600 dark:text-green-400 text-sm font-medium hover:underline">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
