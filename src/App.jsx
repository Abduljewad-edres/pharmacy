import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import FindMedicines from './pages/FindMedicines'
import Categories from './pages/Categories'
import HealthAdvice, { HealthAdviceArticle } from './pages/HealthAdvice'
import Promotions from './pages/Promotions'
import FAQ from './pages/FAQ'
import Contact from './pages/Contact'
import RequestMedicine from './pages/RequestMedicine'
import Dashboard from './pages/Dashboard'
import TrackOrder from './pages/TrackOrder'
import { useCms } from './context/CmsContext'

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.25 }}
  >
    {children}
  </motion.div>
)

export default function App() {
  const location = useLocation()
  const { error, refreshContent } = useCms()
  const isAdminRoute = location.pathname.startsWith('/dashboard')

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {!isAdminRoute && <Navbar />}
      <main className="flex-1">
        {!isAdminRoute && error && (
          <div role="alert" className="mt-16 bg-red-50 text-red-700 px-4 py-3 text-center text-sm">
            Unable to load live pharmacy data: {error}
            <button onClick={() => refreshContent().catch(() => {})} className="ml-3 font-semibold underline">
              Retry
            </button>
          </div>
        )}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/track-order" element={<PageWrapper><TrackOrder /></PageWrapper>} />
            <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
            <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
            <Route path="/services" element={<PageWrapper><Services /></PageWrapper>} />
            <Route path="/medicines" element={<PageWrapper><FindMedicines /></PageWrapper>} />
            <Route path="/categories" element={<PageWrapper><Categories /></PageWrapper>} />
            <Route path="/health-advice" element={<PageWrapper><HealthAdvice /></PageWrapper>} />
            <Route path="/health-advice/:id" element={<PageWrapper><HealthAdviceArticle /></PageWrapper>} />
            <Route path="/promotions" element={<PageWrapper><Promotions /></PageWrapper>} />
            <Route path="/faq" element={<PageWrapper><FAQ /></PageWrapper>} />
            <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
            <Route path="/request" element={<PageWrapper><RequestMedicine /></PageWrapper>} />
          </Routes>
        </AnimatePresence>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <ScrollToTop />}
    </div>
  )
}
