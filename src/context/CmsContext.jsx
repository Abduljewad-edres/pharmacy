import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api'

const collectionNames = ['medicines', 'categories', 'promotions', 'services', 'testimonials', 'healthTips']
const defaultSettings = {
  pharmacyName: 'MediCare',
  tagline: 'Your trusted community pharmacy dedicated to your health and wellbeing.',
  phone: '+44 70 0000 0000',
  email: 'info@medicare-pharmacy.com',
  address: '123 High Street, London',
  whatsappNumber: '447000000000',
  heroTitle: 'Your Trusted Pharmacy for Better Health',
  heroDescription: 'Quality medicines, expert advice, and compassionate care — all in one place.',
  aboutTitle: 'About MediCare Pharmacy',
  aboutDescription: 'Serving our community with quality care and trusted medicines for over 15 years.',
  servicesTitle: 'Our Services',
  servicesDescription: 'Comprehensive healthcare services designed around your needs.',
  medicinesTitle: 'Find Medicines',
  categoriesTitle: 'Medicine Categories',
  categoriesDescription: 'Browse medicines by health category',
  healthAdviceTitle: 'Health Advice',
  healthAdviceDescription: 'Expert health tips and articles from our qualified pharmacists.',
  promotionsTitle: 'Promotions & Offers',
  promotionsDescription: 'Latest discounts, new arrivals, and seasonal deals.',
  faqTitle: 'Frequently Asked Questions',
  faqDescription: 'Everything you need to know about our services.',
  contactTitle: 'Contact Us',
  contactDescription: "We're here to help. Reach out to our friendly team.",
  requestTitle: 'Request a Medicine',
  requestDescription: "Fill in the form and we'll confirm availability and arrange delivery or collection.",
}

const CmsContext = createContext(null)

export function CmsProvider({ children }) {
  const [data, setData] = useState(Object.fromEntries(collectionNames.map(name => [name, []])))
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshContent = useCallback(async () => {
    setError('')
    try {
      const [collections, siteSettings] = await Promise.all([
        Promise.all(collectionNames.map(name => apiRequest(`/content/${name}`))),
        apiRequest('/settings'),
      ])
      setData(Object.fromEntries(collectionNames.map((name, index) => [name, collections[index]])))
      setSettings({ ...defaultSettings, ...siteSettings })
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    Promise.resolve().then(refreshContent).catch(() => {})
  }, [refreshContent])

  const value = useMemo(
    () => ({ data, settings, loading, error, refreshContent }),
    [data, settings, loading, error, refreshContent],
  )

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>
}

export function useCms() {
  const context = useContext(CmsContext)
  if (!context) throw new Error('useCms must be used within a CmsProvider.')
  return context
}

export { collectionNames, defaultSettings }
