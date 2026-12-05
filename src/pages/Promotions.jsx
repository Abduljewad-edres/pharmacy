import { motion } from 'framer-motion'
import PromotionCard from '../components/PromotionCard'
import { Link } from 'react-router-dom'
import { useCms } from '../context/CmsContext'

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

export default function Promotions() {
  const { data, settings } = useCms()
  const { promotions } = data

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> / <span>Promotions</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">{settings.promotionsTitle}</h1>
          <p className="text-green-100">{settings.promotionsDescription}</p>
        </div>
      </section>

      <section className="py-14 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {promotions.map((promo, i) => (
              <motion.div key={promo.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.07 }}>
                <PromotionCard promo={promo} />
              </motion.div>
            ))}
          </div>

          <div className="mt-10 bg-green-50 dark:bg-green-900/20 rounded-2xl p-6 text-center">
            <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
              Want to be notified of exclusive offers? Contact us to sign up for our newsletter.
            </p>
            <Link to="/contact" className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-colors inline-block">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
