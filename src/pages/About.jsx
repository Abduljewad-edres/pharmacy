import { motion } from 'framer-motion'
import { FaAward, FaHeart, FaUsers, FaShieldAlt } from 'react-icons/fa'
import { useCms } from '../context/CmsContext'

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

const values = [
  { icon: FaHeart, title: 'Patient-First Care', desc: 'Every decision we make is guided by what\'s best for our patients and community.' },
  { icon: FaShieldAlt, title: 'Trust & Integrity', desc: 'We stock only genuine, high-quality medicines and maintain the highest professional standards.' },
  { icon: FaUsers, title: 'Community Focus', desc: 'Rooted in our local community, we\'re proud to serve generations of local families.' },
  { icon: FaAward, title: 'Excellence', desc: 'We continuously invest in training and technology to deliver the best pharmacy experience.' },
]

const team = [
  { name: 'Dr. Sarah Mitchell', role: 'Lead Pharmacist', img: 'https://placehold.co/200x200/16a34a/ffffff?text=SM', experience: '12 years experience' },
  { name: 'James Okafor', role: 'Clinical Pharmacist', img: 'https://placehold.co/200x200/2563eb/ffffff?text=JO', experience: '8 years experience' },
  { name: 'Priya Sharma', role: 'Pharmacy Technician', img: 'https://placehold.co/200x200/7c3aed/ffffff?text=PS', experience: '6 years experience' },
]

export default function About() {
  const { settings } = useCms()

  return (
    <div className="pt-16">
      {/* Header */}
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <a href="/" className="hover:text-white">Home</a> / <span>About</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">{settings.aboutTitle}</h1>
          <p className="text-green-100 max-w-xl">{settings.aboutDescription}</p>
        </div>
      </section>

      {/* History & Mission */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <img
              src="https://placehold.co/560x380/16a34a/ffffff?text=MediCare+Pharmacy"
              alt="MediCare Pharmacy"
              className="rounded-2xl shadow-lg w-full"
            />
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: 0.1 }}>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Our Story</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Founded in 2009, MediCare Pharmacy began as a small community pharmacy with a simple mission: to provide accessible, affordable, and expert healthcare to local residents.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Over 15 years we've grown into a full-service pharmacy offering prescription services, health consultations, vaccinations, home delivery, and much more — while never losing sight of the personal, compassionate service that defines us.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">2009</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Founded</div>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">8,000+</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Happy customers</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-14 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 gap-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="bg-green-700 text-white rounded-2xl p-8">
            <h3 className="text-2xl font-bold mb-3">Our Mission</h3>
            <p className="leading-relaxed text-green-100">
              To provide every customer with safe, effective, and affordable medicines, delivered with expert guidance and genuine care — making quality healthcare accessible to all.
            </p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Our Vision</h3>
            <p className="leading-relaxed text-gray-600 dark:text-gray-400">
              To be the most trusted pharmacy in our community — a place where every person feels supported, informed, and confident in their healthcare decisions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Our Core Values</h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.08 }}
                className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icon className="text-green-600 dark:text-green-400 text-xl" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{title}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Meet Our Team</h2>
            <p className="text-gray-500 dark:text-gray-400">Qualified, compassionate, and dedicated to your health</p>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {team.map((member, i) => (
              <motion.div key={member.name} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center border border-gray-100 dark:border-gray-700">
                <img src={member.img} alt={member.name} className="w-20 h-20 rounded-full mx-auto mb-3 object-cover" />
                <h4 className="font-semibold text-gray-900 dark:text-white">{member.name}</h4>
                <p className="text-sm text-green-600 dark:text-green-400 mb-1">{member.role}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{member.experience}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
