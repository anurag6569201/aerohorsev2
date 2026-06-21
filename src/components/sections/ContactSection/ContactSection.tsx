import { useState, useEffect, useRef, useContext } from 'react'
import { SECTIONS } from '../../../content/sections'
import { ScrollEngineContext } from '../../../scroll/ScrollEngineProvider'
import './ContactSection.css'

interface ContactSectionProps {
  enabled: boolean
}

interface FormData {
  firstName: string
  lastName: string
  phone: string
  email: string
  department: string
  rank: string
  country: string
  state: string
  inquiryType: string
  agencyType: string
  notes: string
}

const FIELD_GROUPS = [
  {
    id: 'group-name',
    label: '01 — Identity',
    fields: ['firstName', 'lastName'],
  },
  {
    id: 'group-contact',
    label: '02 — Contact',
    fields: ['phone', 'email'],
  },
  {
    id: 'group-org',
    label: '03 — Organization',
    fields: ['department', 'rank'],
  },
  {
    id: 'group-location',
    label: '04 — Location',
    fields: ['country', 'state'],
  },
  {
    id: 'group-inquiry',
    label: '05 — Inquiry',
    fields: ['inquiryType', 'agencyType'],
  },
  {
    id: 'group-notes',
    label: '06 — Notes',
    fields: ['notes'],
  },
  {
    id: 'group-submit',
    label: '07 — Submit',
    fields: [],
  },
]

export default function ContactSection({ enabled }: ContactSectionProps) {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    department: '',
    rank: '',
    country: 'United States of America',
    state: '',
    inquiryType: '',
    agencyType: '',
    notes: '',
  })

  const [activeGroup, setActiveGroup] = useState(0)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const scrollEngine = useContext(ScrollEngineContext)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Form submitted:', formData)
  }

  // Drive the active step from scroll position inside the tall wrapper
  useEffect(() => {
    if (!enabled) return
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const computeStep = (scrollY: number) => {
      const wrapperTop = wrapper.offsetTop
      const scrolled = scrollY - wrapperTop
      const totalScrollable = wrapper.offsetHeight - window.innerHeight
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollable))
      const step = Math.min(
        FIELD_GROUPS.length - 1,
        Math.floor(progress * FIELD_GROUPS.length)
      )
      setActiveGroup(step)
    }

    // Run once immediately
    computeStep(window.scrollY)

    // Subscribe to Lenis scroll if available (it emits with the real scrollY)
    const lenis = scrollEngine?.lenis
    if (lenis) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const onLenisScroll = ({ scroll }: any) => computeStep(scroll)
      lenis.on('scroll', onLenisScroll)
      return () => lenis.off('scroll', onLenisScroll)
    }

    // Fallback: native window scroll (when no Lenis)
    const onScroll = () => computeStep(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [enabled, scrollEngine?.lenis])

  if (!enabled) return null

  return (
    <section
      id={SECTIONS.contact.id}
      className="contact-section"
      data-section={SECTIONS.contact.number}
    >
      {/* Tall wrapper that creates the scroll space */}
      <div
        ref={wrapperRef}
        className="contact-scroll-wrapper"
        style={{ height: `${FIELD_GROUPS.length * 100}vh` }}
      >
        {/* Sticky viewport that stays fixed while user scrolls the wrapper */}
        <div ref={stickyRef} className="contact-sticky">
          <br />
          <br />
          {/* ── TOP BAR: step label + big title + subtitle ── */}
          <div className="contact-topbar">
            <h1 className="contact-title">Contact Us</h1>
            <p className="contact-subtitle">Get in touch with Aerohorse Technologies</p>
          </div>

          {/* ── Progress dots — absolutely positioned right side ── */}
          <div className="contact-progress-bar">
            {FIELD_GROUPS.map((_, i) => (
              <div
                key={i}
                className={`contact-progress-dot ${i <= activeGroup ? 'active' : ''} ${i === activeGroup ? 'current' : ''}`}
              />
            ))}
          </div>

          {/* ── CENTER: form panels, vertically & horizontally centered ── */}
          <div className="contact-center">
            <form className="contact-form" onSubmit={handleSubmit}>

            {/* ── Group 0: Name ── */}
            <div className={`contact-field-panel ${activeGroup === 0 ? 'visible' : activeGroup > 0 ? 'exited' : 'pending'}`}>
              <div className="field-row">
                <div className="form-group">
                  <label htmlFor="firstName">FIRST NAME<span className="required">*</span></label>
                  <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required autoComplete="given-name" />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">LAST NAME<span className="required">*</span></label>
                  <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required autoComplete="family-name" />
                </div>
              </div>
            </div>

            {/* ── Group 1: Contact ── */}
            <div className={`contact-field-panel ${activeGroup === 1 ? 'visible' : activeGroup > 1 ? 'exited' : 'pending'}`}>
              <div className="field-row">
                <div className="form-group">
                  <label htmlFor="phone">PHONE<span className="required">*</span></label>
                  <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} required autoComplete="tel" />
                </div>
                <div className="form-group">
                  <label htmlFor="email">EMAIL<span className="required">*</span></label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" />
                </div>
              </div>
            </div>

            {/* ── Group 2: Organization ── */}
            <div className={`contact-field-panel ${activeGroup === 2 ? 'visible' : activeGroup > 2 ? 'exited' : 'pending'}`}>
              <div className="field-row">
                <div className="form-group">
                  <label htmlFor="department">DEPARTMENT / AGENCY / COMPANY<span className="required">*</span></label>
                  <input type="text" id="department" name="department" value={formData.department} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="rank">RANK / POSITION</label>
                  <select id="rank" name="rank" value={formData.rank} onChange={handleChange}>
                    <option value="" disabled>Select rank</option>
                    <option value="officer">Officer</option>
                    <option value="director">Director</option>
                    <option value="manager">Manager</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ── Group 3: Location ── */}
            <div className={`contact-field-panel ${activeGroup === 3 ? 'visible' : activeGroup > 3 ? 'exited' : 'pending'}`}>
              <div className="field-row">
                <div className="form-group">
                  <label htmlFor="country">COUNTRY<span className="required">*</span></label>
                  <select id="country" name="country" value={formData.country} onChange={handleChange} required>
                    <option value="United States of America">United States of America</option>
                    <option value="India">India</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Australia">Australia</option>
                    <option value="Canada">Canada</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="state">STATE<span className="required">*</span></label>
                  <select id="state" name="state" value={formData.state} onChange={handleChange} required>
                    <option value="" disabled>Please Select</option>
                    <option value="CA">California</option>
                    <option value="NY">New York</option>
                    <option value="TX">Texas</option>
                    <option value="FL">Florida</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ── Group 4: Inquiry ── */}
            <div className={`contact-field-panel ${activeGroup === 4 ? 'visible' : activeGroup > 4 ? 'exited' : 'pending'}`}>
              <div className="field-row">
                <div className="form-group">
                  <label htmlFor="inquiryType">INQUIRY TYPE<span className="required">*</span></label>
                  <select id="inquiryType" name="inquiryType" value={formData.inquiryType} onChange={handleChange} required>
                    <option value="" disabled>Please Select</option>
                    <option value="sales">Sales</option>
                    <option value="support">Support</option>
                    <option value="partnership">Partnership</option>
                    <option value="press">Press</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="agencyType">AGENCY TYPE<span className="required">*</span></label>
                  <select id="agencyType" name="agencyType" value={formData.agencyType} onChange={handleChange} required>
                    <option value="" disabled>Please Select</option>
                    <option value="government">Government</option>
                    <option value="military">Military</option>
                    <option value="law_enforcement">Law Enforcement</option>
                    <option value="commercial">Commercial Enterprise</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ── Group 5: Notes ── */}
            <div className={`contact-field-panel ${activeGroup === 5 ? 'visible' : activeGroup > 5 ? 'exited' : 'pending'}`}>
              <div className="form-group full-width">
                <label htmlFor="notes">NOTES</label>
                <textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} />
              </div>
            </div>

            {/* ── Group 6: Submit ── */}
            <div className={`contact-field-panel ${activeGroup === 6 ? 'visible' : activeGroup > 6 ? 'exited' : 'pending'}`}>
              <div className="submit-panel">
                <p className="submit-summary">Ready to connect with Aerohorse Technologies?</p>
                <button type="submit" className="contact-submit-button">
                  SEND TRANSMISSION
                </button>
              </div>
            </div>

            </form>
          </div>{/* /contact-center */}

          {/* ── Bottom scroll hint ── */}
          <div className="contact-bottom-hint">
            <span>scroll to continue</span>
            <div className="scroll-arrow" />
          </div>

        </div>{/* /contact-sticky */}
      </div>{/* /contact-scroll-wrapper */}
    </section>
  )
}
