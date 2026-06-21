import { Routes, Route } from 'react-router-dom'
import LandingPage from './components/LandingPage'
import ContactPage from './pages/ContactPage'
import DeliveryDronePage from './pages/DeliveryDronePage'
import HardwareProductPage from './components/productPages/HardwareProductPage'
import NavbarStoryPage from './components/navbarPages/NavbarStoryPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/delivery-drone" element={<DeliveryDronePage />} />
      <Route path="/surveillance-drone" element={<HardwareProductPage productId="surveillance-drone" />} />
      <Route path="/fixed-wing" element={<HardwareProductPage productId="fixed-wing" />} />
      <Route path="/beach-safety-drone" element={<HardwareProductPage productId="beach-safety-drone" />} />
      <Route path="/delivery-pod" element={<HardwareProductPage productId="delivery-pod" />} />
      <Route path="/skydock" element={<HardwareProductPage productId="skydock" />} />
      <Route path="/industries" element={<NavbarStoryPage pageId="industries" />} />
      <Route path="/company" element={<NavbarStoryPage pageId="company" />} />
      <Route path="/careers" element={<NavbarStoryPage pageId="careers" />} />
    </Routes>
  )
}

export default App
