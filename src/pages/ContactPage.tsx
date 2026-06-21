import ScrollEngineProvider from '../scroll/ScrollEngineProvider'
import LandingNavbar from '../components/LandingNavbar'
import ContactSection from '../components/sections/ContactSection/ContactSection'
import SiteFooter from '../components/SiteFooter'

export default function ContactPage() {
  return (
    <ScrollEngineProvider>
      <div className="page page--ready">
        <LandingNavbar visible={true} />
        <ContactSection enabled={true} />
        <SiteFooter />
      </div>
    </ScrollEngineProvider>
  )
}
