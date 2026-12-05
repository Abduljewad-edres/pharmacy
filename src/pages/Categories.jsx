import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  FaPills, FaLeaf, FaBaby, FaSyringe, FaHeart,
  FaHandHoldingMedical, FaEye, FaWind, FaFirstAid
} from 'react-icons/fa'
import MedicineCard from '../components/MedicineCard'
import { useCms } from '../context/CmsContext'

const iconMap = {
  FaPills, FaCapsules: FaPills, FaLeaf, FaBaby, FaSyringe,
  FaHeart, FaHandHoldingMedical, FaEye, FaWind, FaStomach: FaFirstAid,
}

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

export default function Categories() {
  const { data, settings } = useCms()
  const { categories, medicines } = data
  const [selected, setSelected] = useState(null)

  const filtered = selected ? medicines.filter(m => m.category === selected) : []

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <a href="/" className="hover:text-white">Home</a> / <span>Categories</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">{settings.categoriesTitle}</h1>
          <p className="text-green-100">{settings.categoriesDescription}</p>
        </div>
      </section>

      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-10">
            {categories.map((cat, i) => {
              const Icon = iconMap[cat.icon] || FaPills
              const isActive = selected === cat.name
              return (
                <motion.button
                  key={cat.id}
                  initial="hidden" whileInView="visible" viewport={{ once: true }}
                  variants={fadeUp} transition={{ delay: i * 0.04 }}
                  onClick={() => setSelected(isActive ? null : cat.name)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    isActive
                      ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-green-300'
                  }`}
                >
                  <Icon className={`text-2xl ${isActive ? 'text-green-600' : 'text-gray-500 dark:text-gray-400'}`} />
                  <span className={`text-xs font-medium text-center ${isActive ? 'text-green-700 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>
                    {cat.name}
                  </span>
                  <span className="text-xs text-gray-400">{medicines.filter(m => m.category === cat.name).length} items</span>
                </motion.button>
              )
            })}
          </div>

          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selected}</h2>
                <button onClick={() => setSelected(null)} className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  Clear ×
                </button>
              </div>
              {filtered.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filtered.map(m => <MedicineCard key={m.id} medicine={m} />)}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-sm py-10 text-center">
                  No medicines in this category yet. Contact us to enquire.
                </p>
              )}
            </motion.div>
          )}

          {!selected && (
            <p className="text-center text-gray-400 text-sm py-10">
              Select a category above to browse medicines
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
