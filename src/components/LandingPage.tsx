import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Canvas } from '@react-three/fiber'
import type { Group, Mesh } from 'three'
import { SECTIONS } from '../content/sections'
import { useScrollExperience, SCROLL_PIXELS_PER_SECOND, VIDEO_PLAYBACK_RATE } from '../hooks/useScrollExperience'
import { useIsMobileExperience } from '../hooks/useIsMobileExperience'
import { MOBILE_VIDEO_SCROLL_SCALE } from '../lib/device'
import { hasCinematicIntroPlayed, markCinematicIntroPlayed } from '../lib/cinematicIntroStorage'
import type { DroneViewId } from '../lib/computeDroneCameraViews'
import type { DroneCalloutOverlay } from '../lib/droneCalloutLayout'
import { ScrollTrigger } from '../lib/gsap'
import { resetWindowScroll } from '../lib/scrollReset'
import { syncScrollAnimations } from '../lib/scrollTriggerDefaults'
import ScrollEngineProvider from '../scroll/ScrollEngineProvider'
import CustomCursor from './cursor/CustomCursor'
import ExperienceOverlays from './overlays/ExperienceOverlays'
import SectionNavRail from './overlays/SectionNavRail'
import CommandLayerSection from './sections/CommandLayerSection'
import HardwareEcosystemSection from './sections/HardwareEcosystemSection'
import IndustriesSection from './sections/IndustriesSection'
import InfraAwakensSection from './sections/InfraAwakensSection'
import LivingNetworkSection from './sections/LivingNetworkSection'
import OneEcosystemSection from './sections/OneEcosystemSection'
import VisionSection from './sections/VisionSection'
import DroneScene from './DroneScene'
import DroneCameraController, {
  type LandingAutoplayDirection,
} from './DroneCameraController'
import DroneMeshPicker from './DroneMeshPicker'
import DroneMeshScreenAnchor from './DroneMeshScreenAnchor'
import DroneSelectionLabel from './DroneSelectionLabel'
import DroneViewPicker from './DroneViewPicker'
import HeroTypography from './HeroTypography'
import LandingNavbar from './LandingNavbar'
import Loader from './Loader'
import SiteFooter from './SiteFooter'
import './LandingPage.css'

export default function LandingPage() {
  return (
    <ScrollEngineProvider>
      <LandingPageContent />
    </ScrollEngineProvider>
  )
}

function LandingPageContent() {
  const isMobile = useIsMobileExperience()
  const [skipCinematicIntro] = useState(() => hasCinematicIntroPlayed())
  const videoRef = useRef<HTMLVideoElement>(null)
  const scrollTrackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const scrollControlRef = useRef<{ unlockScroll: () => void; snapToLandingEnd: () => void } | null>(
    null,
  )
  const [videoReady, setVideoReady] = useState(false)
  const [droneReady, setDroneReady] = useState(false)
  const [scrollDistance, setScrollDistance] = useState(0)
  const [landingScrollDistance, setLandingScrollDistance] = useState(0)
  const [modelRoot, setModelRoot] = useState<Group | null>(null)
  const [activeView, setActiveView] = useState<DroneViewId>(() =>
    skipCinematicIntro ? 'front' : 'gimbal-pov',
  )
  const [landingAutoplay, setLandingAutoplay] = useState<LandingAutoplayDirection | null>(null)
  const [landingProgress, setLandingProgress] = useState(() => (skipCinematicIntro ? 1 : 0))
  const [hasCompletedLanding, setHasCompletedLanding] = useState(() => skipCinematicIntro)
  const [heroCanvasActive, setHeroCanvasActive] = useState(true)
  const [sectionsReady, setSectionsReady] = useState(false)
  const [selectedMesh, setSelectedMesh] = useState<Mesh | null>(null)
  const calloutOverlayRef = useRef<DroneCalloutOverlay | null>(null)
  const isLoaded = videoReady && droneReady

  const handleDroneReady = useCallback(() => {
    setDroneReady(true)
  }, [])

  const handleModelReady = useCallback((model: Group) => {
    setModelRoot(model)
  }, [])

  const handleMeshSelect = useCallback((mesh: Mesh | null) => {
    setSelectedMesh(mesh)
  }, [])

  const handleVideoReady = useCallback(() => {
    const video = videoRef.current
    if (skipCinematicIntro && video && Number.isFinite(video.duration)) {
      video.currentTime = Math.max(0, video.duration - 0.04)
    }
    setVideoReady(true)
  }, [skipCinematicIntro])

  const handleVideoMetadata = useCallback(() => {
    const video = videoRef.current
    if (!video || !Number.isFinite(video.duration)) return

    video.pause()
    if (skipCinematicIntro) {
      video.currentTime = Math.max(0, video.duration - 0.04)
    } else {
      video.currentTime = 0
    }
    video.playbackRate = VIDEO_PLAYBACK_RATE

    const baseScrollDistance = (video.duration / VIDEO_PLAYBACK_RATE) * SCROLL_PIXELS_PER_SECOND
    const mobileScale = isMobile ? MOBILE_VIDEO_SCROLL_SCALE : 1
    setScrollDistance(Math.round(baseScrollDistance * mobileScale))
    setLandingScrollDistance(Math.round(window.innerHeight * (isMobile ? 0.75 : 1)))
  }, [isMobile, skipCinematicIntro])

  const handleLandingProgress = useCallback((progress: number) => {
    setLandingProgress(progress)
  }, [])

  const handleVideoScrollComplete = useCallback(() => {
    setLandingAutoplay('forward')
  }, [])

  const handleLandingReverseStart = useCallback(() => {
    setHasCompletedLanding(false)
    setLandingAutoplay('reverse')
  }, [])

  const handleLandingForwardComplete = useCallback(() => {
    setLandingAutoplay(null)
    setActiveView('front')
    setHasCompletedLanding(true)
    markCinematicIntroPlayed()
    scrollControlRef.current?.snapToLandingEnd()
    scrollControlRef.current?.unlockScroll()
  }, [])

  const handleLandingReverseComplete = useCallback(() => {
    setLandingAutoplay(null)
    setActiveView('gimbal-pov')
    setHasCompletedLanding(false)
    scrollControlRef.current?.unlockScroll()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (video.readyState >= 1) { // HAVE_METADATA
      handleVideoMetadata()
    }
    if (video.readyState >= 3) { // HAVE_FUTURE_DATA
      handleVideoReady()
    }

    // `loadeddata` (readyState >= 2) is enough to start — every scrub write
    // is already guarded behind readyState checks.
    const onLoadedData = () => handleVideoReady()
    video.addEventListener('loadeddata', onLoadedData)

    // Safety net: mobile browsers (iOS Low Power Mode, Data Saver) may never
    // preload the video, which used to strand users on the loader forever.
    // If the video still has no metadata after a grace period, skip the
    // scroll-scrubbed intro entirely and reveal the completed hero state.
    const timeoutId = window.setTimeout(() => {
      if (video.readyState < 1) {
        const fallbackLanding = Math.round(window.innerHeight * (isMobile ? 0.75 : 1))
        const fallbackScroll = Math.round(window.innerHeight * (isMobile ? 2.8 : 4.2))
        setScrollDistance(fallbackScroll)
        setLandingScrollDistance((prev) => (prev > 0 ? prev : fallbackLanding))
        setActiveView('front')
        setHasCompletedLanding(true)
        setLandingProgress(1)
      }
      setVideoReady(true)
    }, isMobile ? 5000 : 7000)

    return () => {
      video.removeEventListener('loadeddata', onLoadedData)
      window.clearTimeout(timeoutId)
    }
  }, [handleVideoMetadata, handleVideoReady, isMobile])

  useScrollExperience({
    enabled: isLoaded && landingScrollDistance > 0,
    scrollDistance,
    landingScrollDistance,
    isScrollLocked: landingAutoplay !== null,
    skipCinematicIntro,
    videoRef,
    trackRef: scrollTrackRef,
    stickyRef,
    onVideoScrollComplete: handleVideoScrollComplete,
    onLandingReverseStart: handleLandingReverseStart,
    scrollControlRef,
  })

  useEffect(() => {
    document.documentElement.classList.toggle('is-landing-locked', landingAutoplay !== null)

    return () => {
      document.documentElement.classList.remove('is-landing-locked')
    }
  }, [landingAutoplay])

  useEffect(() => {
    if (!isLoaded) {
      document.documentElement.classList.add('is-loading')
      document.body.classList.add('is-loading')
      setSectionsReady(false)
      return
    }

    // Reset before unlocking scroll — mobile Safari restores the pre-refresh
    // position when `position: fixed` loading locks are removed.
    resetWindowScroll()
    document.documentElement.classList.remove('is-loading')
    document.body.classList.remove('is-loading')

    const refreshTimers = [
      window.setTimeout(() => {
        resetWindowScroll()
        scrollControlRef.current?.snapToLandingEnd()
        ScrollTrigger.refresh()
        syncScrollAnimations()
      }, 0),
      window.setTimeout(() => {
        scrollControlRef.current?.snapToLandingEnd()
        ScrollTrigger.refresh()
        syncScrollAnimations()
      }, isMobile ? 180 : 80),
    ]

    return () => {
      refreshTimers.forEach((timer) => window.clearTimeout(timer))
      document.documentElement.classList.remove('is-loading')
      document.body.classList.remove('is-loading')
    }
  }, [isLoaded, isMobile])

  useEffect(() => {
    if (!isLoaded) {
      setSectionsReady(false)
      return
    }

    if (!skipCinematicIntro) {
      setSectionsReady(true)
      return
    }

    // Returning visitors: let the hero snap finish before section pins measure layout.
    const timer = window.setTimeout(() => {
      scrollControlRef.current?.snapToLandingEnd()
      ScrollTrigger.refresh()
      syncScrollAnimations()
      setSectionsReady(true)
    }, isMobile ? 220 : 80)

    return () => window.clearTimeout(timer)
  }, [isLoaded, isMobile, skipCinematicIntro])

  useEffect(() => {
    if (!isLoaded) return

    const track = scrollTrackRef.current
    if (!track) return

    if (skipCinematicIntro) {
      setHeroCanvasActive(true)
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom top',
      onLeave: () => {
        // Pin spacers on mobile can false-trigger onLeave while the hero is still visible.
        const heroBottom = track.getBoundingClientRect().bottom
        if (heroBottom > 48) return
        setHeroCanvasActive(false)
      },
      onEnterBack: () => setHeroCanvasActive(true),
    })

    return () => {
      trigger.kill()
    }
  }, [isLoaded, skipCinematicIntro])

  const showLandingNavbar = hasCompletedLanding && landingAutoplay !== 'reverse'
  const showSelectionCallout = showLandingNavbar && selectedMesh !== null
  const showSectionNav = isLoaded && (showLandingNavbar || landingProgress > 0)
  const earthProgress = landingAutoplay
    ? landingProgress
    : hasCompletedLanding
      ? 1
      : 0

  const heroFrameloop =
    isMobile
      ? landingAutoplay !== null || heroCanvasActive
        ? 'always'
        : 'demand'
      : heroCanvasActive || landingAutoplay !== null
        ? 'always'
        : 'demand'

  const mobileScrollThrough = isMobile && !showLandingNavbar

  return (
    <>
      {!isLoaded && <Loader />}

      <video
        ref={videoRef}
        className="landing-video-source"
        src="/video/aerohorse.mp4"
        muted
        playsInline
        preload={skipCinematicIntro || !isMobile ? 'auto' : 'metadata'}
        onLoadedMetadata={handleVideoMetadata}
        onCanPlayThrough={handleVideoReady}
      />

      <div className={`page ${isLoaded ? 'page--ready' : 'page--loading'}`}>
        <section
          ref={scrollTrackRef}
          id={SECTIONS.hero.id}
          className="lens-experience-track"
          data-section={SECTIONS.hero.number}
          style={{ height: `calc(100svh + ${scrollDistance + landingScrollDistance}px)` }}
        >
          <div ref={stickyRef} className="lens-experience">
            <div
              className="lens-experience__earth"
              aria-hidden="true"
              style={
                {
                  '--earth-progress': earthProgress,
                } as CSSProperties
              }
            >
              <img
                className="lens-experience__earth-image"
                src="/earth_rising.webp"
                alt=""
                fetchPriority="high"
                loading="eager"
                decoding="async"
              />
            </div>
            <HeroTypography visible={showLandingNavbar} />
            <Canvas
              className={`lens-experience__canvas${mobileScrollThrough ? ' lens-experience__canvas--scroll-through' : ''}`}
              camera={{ position: [0, 0, 10], fov: 45, near: 0.01, far: 1000 }}
              dpr={isMobile ? [1, 1.25] : [1, 2]}
              frameloop={heroFrameloop}
              gl={{
                antialias: !isMobile,
                alpha: true,
                powerPreference: isMobile ? 'low-power' : 'high-performance',
              }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0)
              }}
            >
              <Suspense fallback={null}>
                <DroneScene
                  videoRef={videoRef}
                  videoReady={videoReady}
                  selectedMesh={selectedMesh}
                  onModelReady={handleModelReady}
                />
                <DroneMeshPicker model={modelRoot} onSelect={handleMeshSelect} />
                <DroneMeshScreenAnchor
                  mesh={showSelectionCallout ? selectedMesh : null}
                  overlayRef={calloutOverlayRef}
                />
                <DroneCameraController
                  model={modelRoot}
                  activeView={activeView}
                  selectedMesh={selectedMesh}
                  landingAutoplay={landingAutoplay}
                  onLandingProgress={handleLandingProgress}
                  onLandingForwardComplete={handleLandingForwardComplete}
                  onLandingReverseComplete={handleLandingReverseComplete}
                  onReady={handleDroneReady}
                />
              </Suspense>
            </Canvas>

            {isLoaded && (
              <>
                <DroneSelectionLabel
                  overlayRef={calloutOverlayRef}
                  mesh={selectedMesh}
                  visible={showSelectionCallout}
                />
                {showLandingNavbar && (
                  <DroneViewPicker activeView={activeView} onChange={setActiveView} />
                )}
              </>
            )}
          </div>
        </section>

        <InfraAwakensSection enabled={sectionsReady} />
        <LivingNetworkSection enabled={sectionsReady} />
        <CommandLayerSection enabled={sectionsReady} />
        <section className="section-seam" aria-hidden="true" />
        <section className="section-seam" aria-hidden="true" />
        <div className="ecosystem-chapter">
          <div className="ecosystem-chapter__ambient" aria-hidden="true" />
          <HardwareEcosystemSection enabled={sectionsReady} />
          <OneEcosystemSection enabled={sectionsReady} />
        </div>
        <section
          className="section-seam"
          aria-hidden="true"
          style={{ '--seam-bg': '#010818', '--seam-shadow': '0 0 80px 50px #0e0e11' } as CSSProperties}
        />
        <IndustriesSection enabled={sectionsReady} />
        <section
          className="section-seam"
          aria-hidden="true"
          style={{ '--seam-bg': '#05060e', '--seam-shadow': '0 0 80px 50px #0e0e11' } as CSSProperties}
        />
        <section
          className="section-seam"
          aria-hidden="true"
          style={{ '--seam-bg': '#05060e', '--seam-shadow': '0 0 120px 80px #05060e' } as CSSProperties}
        />
        <VisionSection enabled={sectionsReady} />
        <section
          className="section-seam"
          aria-hidden="true"
          style={{ '--seam-bg': '#05060e', '--seam-shadow': '0 0 30px 20px #05060e' } as CSSProperties}
        />
        <SiteFooter />

        <LandingNavbar visible={showLandingNavbar} />
        <SectionNavRail visible={showSectionNav} />
        <ExperienceOverlays enabled={sectionsReady} />
        <CustomCursor enabled={isLoaded && sectionsReady} />
      </div>
    </>
  )
}
