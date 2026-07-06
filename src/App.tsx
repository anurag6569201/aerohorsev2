import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Loader from './components/Loader'
import ScrollToTop from './scroll/ScrollToTop'
import './Global.css'

// Route-level code splitting: the landing experience carries Three.js,
// GSAP timelines and the video pipeline — other pages shouldn't pay for it.
const LandingPage = lazy(() => import('./components/LandingPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const DeliveryDronePage = lazy(() => import('./pages/DeliveryDronePage'))
const HardwareProductPage = lazy(() => import('./components/productPages/HardwareProductPage'))

function App() {
  return (
    <Suspense fallback={<Loader />}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/delivery-drone" element={<DeliveryDronePage />} />
        <Route path="/surveillance-drone" element={<HardwareProductPage productId="surveillance-drone" />} />
        <Route path="/fixed-wing" element={<HardwareProductPage productId="fixed-wing" />} />
        <Route path="/beach-safety-drone" element={<HardwareProductPage productId="beach-safety-drone" />} />
        <Route path="/delivery-pod" element={<HardwareProductPage productId="delivery-pod" />} />
        <Route path="/skydock" element={<HardwareProductPage productId="skydock" />} />
      </Routes>
    </Suspense>
  )
}

export default App
