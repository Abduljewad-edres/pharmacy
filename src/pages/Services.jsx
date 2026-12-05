import { motion } from 'framer-motion'
import {
  FaFilePrescription, FaPills, FaHeartbeat, FaSyringe,
  FaTruck, FaUserMd, FaFirstAid, FaVials, FaFlask
} from 'react-icons/fa'
import { useCms } from '../context/CmsContext'

const iconMap = {
  FaFilePrescription, FaPills, FaHeartbeat, FaSyringe,
  FaTruck, FaUserMd, FaFirstAid, FaVials, FaFlask,
}

const colorMap = {
  green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
  blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  red: 'bg-red-100 dark:bg-red-900/30 text-red-500 dark:text-red-400',
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
  yellow: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
  teal: 'bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400',
  orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
  pink: 'bg-pink-100 dark:bg-pink-900/30 text-pink-500 dark:text-pink-400',
}

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

export default function Services() {
  const { data, settings } = useCms()
  const { services } = data

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <a href="/" className="hover:text-white">Home</a> / <span>Services</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">{settings.servicesTitle}</h1>
          <p className="text-green-100 max-w-xl">{settings.servicesDescription}</p>
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => {
              const Icon = iconMap[s.icon] || FaPills
              const colors = colorMap[s.color] || colorMap.green
              return (
                <motion.div
                  key={s.id}
                  initial="hidden" whileInView="visible" viewport={{ once: true }}
                  variants={fadeUp} transition={{ delay: i * 0.06 }}
                  className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-6 hover:shadow-md transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colors}`}>
                    <Icon className="text-xl" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{s.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{s.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-green-700 text-white text-center">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <h2 className="text-2xl font-bold mb-3">Not sure which service you need?</h2>
          <p className="text-green-100 mb-6">Our pharmacists are happy to help. Get in touch today.</p>
          <a href="/contact" className="bg-white text-green-700 hover:bg-green-50 font-semibold px-6 py-3 rounded-xl transition-colors inline-block">
            Contact Us
          </a>
        </motion.div>
      </section>
    </div>
  )
}
