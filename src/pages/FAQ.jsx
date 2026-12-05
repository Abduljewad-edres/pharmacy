import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaChevronDown } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { useCms } from '../context/CmsContext'

const faqs = [
  { q: 'Do you provide home delivery?', a: 'Yes! We offer same-day and next-day delivery for all medicines including prescriptions. Delivery is free on orders over £25. Contact us via WhatsApp or phone to place a delivery order.' },
  { q: 'Are prescriptions required for all medicines?', a: 'No. Many medicines are available over-the-counter without a prescription. However, certain medicines such as antibiotics, controlled drugs, and some specialist treatments do require a valid prescription from a GP or other qualified prescriber.' },
  { q: 'What are your opening hours?', a: 'We\'re open Monday to Friday 8:00 AM – 8:00 PM, Saturday 9:00 AM – 6:00 PM, Sunday 10:00 AM – 4:00 PM, and Bank Holidays 10:00 AM – 2:00 PM.' },
  { q: 'How can I order medicines online?', a: 'You can use the "Request Medicine" form on our website or send us a WhatsApp message. Fill in your name, phone number, medicine name, and quantity. Our team will confirm availability and arrange delivery or collection.' },
  { q: 'Do you sell medical equipment?', a: 'Yes, we stock a range of medical equipment including blood pressure monitors, glucose meters, thermometers, mobility aids, and first aid kits. Contact us to check availability of a specific item.' },
  { q: 'Can I get a free blood pressure check?', a: 'Absolutely. We offer free blood pressure monitoring at the pharmacy during opening hours. No appointment needed — just walk in and our pharmacist will be happy to help.' },
  { q: 'Do you offer vaccination services?', a: 'Yes, we provide flu vaccinations, travel vaccines, and other immunisation services. These are administered by trained pharmacists in a private consultation room. Contact us to book an appointment.' },
  { q: 'How do I dispose of old or unused medicines?', a: 'Please never put medicines in the bin or flush them down the toilet. Bring any old, expired, or unused medicines to us — we\'ll dispose of them safely and responsibly at no charge.' },
  { q: 'Can I speak with a pharmacist privately?', a: 'Yes. We have a private consultation room available for any health concerns, medication queries, or sensitive discussions. All conversations are completely confidential.' },
  { q: 'Do you accept NHS prescriptions?', a: 'Yes, we accept all NHS and private prescriptions. You can also set up a Repeat Prescription collection service with us so we collect prescriptions directly from your GP surgery.' },
]

function FAQItem({ q, a, isOpen, toggle }) {
  return (
    <div className="border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden">
      <button
        onClick={toggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
      >
        <span className="font-medium text-gray-900 dark:text-white text-sm pr-4">{q}</span>
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <FaChevronDown className="text-green-600 dark:text-green-400 shrink-0" />
        </motion.span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <p className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  const { settings } = useCms()
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-green-200 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> / <span>FAQ</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">{settings.faqTitle}</h1>
          <p className="text-green-100">{settings.faqDescription}</p>
        </div>
      </section>

      <section className="py-14 bg-white dark:bg-gray-950">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex flex-col gap-3">
            {faqs.map((item, i) => (
              <FAQItem
                key={i}
                q={item.q}
                a={item.a}
                isOpen={openIndex === i}
                toggle={() => setOpenIndex(openIndex === i ? null : i)}
              />
            ))}
          </div>

          <div className="mt-10 bg-green-50 dark:bg-green-900/20 rounded-2xl p-6 text-center">
            <p className="text-gray-700 dark:text-gray-300 font-medium mb-1">Still have questions?</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Our pharmacists are happy to help.</p>
            <Link to="/contact" className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-colors inline-block">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
