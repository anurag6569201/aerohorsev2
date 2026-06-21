import { Routes, Route } from 'react-router-dom'
import LandingPage from './components/LandingPage'
import ContactPage from './pages/ContactPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/contact" element={<ContactPage />} />
    </Routes>
  )
}

export default App
