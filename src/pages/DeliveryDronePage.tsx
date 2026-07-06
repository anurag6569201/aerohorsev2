import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { ScrollTrigger } from '../lib/gsap'
import { scrubScrollTrigger } from '../lib/scrollTriggerDefaults'
import ScrollEngineProvider from '../scroll/ScrollEngineProvider'
import { useScrollEngine } from '../hooks/useScrollEngine'
import LandingNavbar from '../components/LandingNavbar'
import SiteFooter from '../components/SiteFooter'
import DeliveryHeroSection from '../components/sections/DeliveryDrone/DeliveryHeroSection'
import DeliveryFeaturesSection from '../components/sections/DeliveryDrone/DeliveryFeaturesSection'
import DeliverySpecsSection from '../components/sections/DeliveryDrone/DeliverySpecsSection'
import '../components/HeroTypography.css'
import '../components/sections/DeliveryDrone/DeliveryDrone.css'

const SCROLL_PIXELS_PER_SECOND = 800

function DeliveryDroneContent() {
  const pageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const { lenis, isReady } = useScrollEngine()

  useEffect(() => {
    if (!isReady || !lenis) return

    const video = videoRef.current
    const track = trackRef.current
    const sticky = stickyRef.current
    
    if (!video || !track || !sticky) return

    let tl: gsap.core.Timeline | null = null
    let pinTrigger: ScrollTrigger | null = null

    const initScroll = () => {
      if (!Number.isFinite(video.duration) || video.duration === 0) return

      video.pause()
      video.currentTime = 0

      const videoScrollDistance = video.duration * SCROLL_PIXELS_PER_SECOND
      const textRevealDistance = 1500
      const totalScrollDistance = videoScrollDistance + textRevealDistance

      track.style.height = `calc(100svh + ${totalScrollDistance}px)`

      const playback = { time: 0 }

      pinTrigger = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: `+=${totalScrollDistance}`,
        pin: sticky,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      })

      tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: `+=${totalScrollDistance}`,
          ...scrubScrollTrigger(1.5),
        }
      })

      const videoRatio = videoScrollDistance / totalScrollDistance
      const textRatio = textRevealDistance / totalScrollDistance

      tl.to(playback, {
        time: video.duration,
        ease: 'none',
        duration: videoRatio,
        onUpdate: () => {
          if (video.readyState >= 2) {
            video.currentTime = playback.time
          }
        },
      }, 0)

      const reveals = gsap.utils.toArray('.delivery-hero-overlay-wrapper .delivery-reveal') as HTMLElement[]
      const actions = document.querySelector('.delivery-hero-overlay-wrapper .delivery-hero__actions')

      gsap.set(reveals, { opacity: 0, filter: 'blur(12px)', y: 40 })
      if (actions) gsap.set(actions, { opacity: 0, y: 20 })

      if (reveals.length > 0) {
        tl.to(reveals, {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          stagger: (textRatio * 0.6) / reveals.length,
          ease: 'power2.out',
          duration: textRatio * 0.4
        }, videoRatio)
      }

      if (actions) {
        tl.to(actions, {
          opacity: 1,
          y: 0,
          ease: 'power2.out',
          duration: textRatio * 0.3
        }, videoRatio + textRatio * 0.4)
      }
      
      ScrollTrigger.refresh()
    }

    if (video.readyState >= 1) {
      initScroll()
    } else {
      video.addEventListener('loadedmetadata', initScroll)
    }

    return () => {
      video.removeEventListener('loadedmetadata', initScroll)
      tl?.scrollTrigger?.kill()
      tl?.kill()
      pinTrigger?.kill()
    }
  }, [isReady, lenis])

  return (
    <div ref={pageRef} className="page page--ready delivery-page">
      <LandingNavbar visible={true} />
      
      <section ref={trackRef} className="delivery-video-track">
        <div ref={stickyRef} className="delivery-video-sticky">
          <video
            ref={videoRef}
            className="delivery-background-video"
            src="/pages/delivery_drone/delivery_drone.mp4"
            muted
            playsInline
            preload="auto"
          />
          <div className="delivery-video-overlay" />
          
          <div className="delivery-hero-overlay-wrapper">
            <DeliveryHeroSection />
          </div>
        </div>
      </section>
            <section style={{ height: "1px", width: "100%", position: 'relative', boxShadow: '0 0 80px 50px #030a11', zIndex: '100', background: '#030a11' }}></section>
      <section style={{ height: "1px", width: "100%", position: 'relative', boxShadow: '0 0 80px 40px #030a11', zIndex: '100', background: '#030a11' }}></section>
      <main className="delivery-main-content">
        <DeliverySpecsSection />
        <DeliveryFeaturesSection />
      </main>
      
      <SiteFooter />
    </div>
  )
}

export default function DeliveryDronePage() {
  return (
    <ScrollEngineProvider>
      <DeliveryDroneContent />
    </ScrollEngineProvider>
  )
}
