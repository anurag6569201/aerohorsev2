import { useCallback, useEffect, useMemo, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import type { Group, Mesh, PerspectiveCamera } from 'three'
import { Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { gsap } from '../lib/gsap'
import { isMobileExperience } from '../lib/device'
import { LANDING_AUTOPLAY_DURATION } from '../hooks/useScrollExperience'
import {
  computeDroneCameraViews,
  type DroneCameraView,
  type DroneViewId,
} from '../lib/computeDroneCameraViews'
import { sampleLandingTransition } from '../lib/computeLandingTransition'

const REST_SNAP_DURATION = 0.85
const VIEW_CHANGE_DURATION = 1.15
const LANDING_AUTOPLAY_EASE = 'power1.inOut'

export type LandingAutoplayDirection = 'forward' | 'reverse'

type DroneCameraControllerProps = {
  model: Group | null
  activeView: DroneViewId
  selectedMesh: Mesh | null
  landingAutoplay: LandingAutoplayDirection | null
  onReady?: () => void
  onLandingProgress?: (progress: number) => void
  onLandingForwardComplete?: () => void
  onLandingReverseComplete?: () => void
}

function lockOrbitDistance(view: DroneCameraView, controls: OrbitControlsImpl) {
  const distance = view.position.distanceTo(view.target)
  controls.minDistance = distance
  controls.maxDistance = distance
}

function unlockOrbitDistance(controls: OrbitControlsImpl) {
  controls.minDistance = 0
  controls.maxDistance = Infinity
}

function isLandingSettledView(activeView: DroneViewId, progress: number) {
  return (
    (activeView === 'gimbal-pov' && progress <= 0) ||
    (activeView === 'front' && progress >= 1)
  )
}

function isLockedView(viewId: DroneViewId) {
  return viewId !== 'overview'
}

function applyCameraView(
  view: DroneCameraView,
  camera: PerspectiveCamera,
  controls: OrbitControlsImpl,
) {
  camera.position.copy(view.position)
  controls.target.copy(view.target)
  camera.up.copy(view.up ?? new Vector3(0, 1, 0))
  camera.fov = view.fov
  camera.updateProjectionMatrix()
  controls.update()
}

export default function DroneCameraController({
  model,
  activeView,
  selectedMesh,
  landingAutoplay,
  onReady,
  onLandingProgress,
  onLandingForwardComplete,
  onLandingReverseComplete,
}: DroneCameraControllerProps) {
  const { camera, size } = useThree()
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const tweenRef = useRef<gsap.core.Timeline | null>(null)
  const landingTweenRef = useRef<gsap.core.Tween | null>(null)
  const readyRef = useRef(false)
  const activeViewRef = useRef(activeView)
  const viewsRef = useRef<Record<DroneViewId, DroneCameraView> | null>(null)
  const modelRef = useRef<Group | null>(null)
  const selectedMeshRef = useRef(selectedMesh)
  const landingProgressRef = useRef(0)
  const landingAutoplayRef = useRef(landingAutoplay)
  const onLandingProgressRef = useRef(onLandingProgress)
  const onLandingForwardCompleteRef = useRef(onLandingForwardComplete)
  const onLandingReverseCompleteRef = useRef(onLandingReverseComplete)

  // size.width/height keep views in sync with viewport aspect (portrait
  // compensation) when a phone rotates or the window resizes.
  const views = useMemo(() => {
    if (!model) return null
    return computeDroneCameraViews(model, selectedMesh)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, selectedMesh, size.width, size.height])

  useEffect(() => {
    viewsRef.current = views
    modelRef.current = model
    selectedMeshRef.current = selectedMesh
  }, [model, selectedMesh, views])

  useEffect(() => {
    onLandingProgressRef.current = onLandingProgress
    onLandingForwardCompleteRef.current = onLandingForwardComplete
    onLandingReverseCompleteRef.current = onLandingReverseComplete
  }, [onLandingForwardComplete, onLandingProgress, onLandingReverseComplete])

  const applyLandingProgress = useCallback(
    (progress: number) => {
      const currentModel = modelRef.current
      const controls = controlsRef.current
      if (!currentModel || !controls) return

      landingProgressRef.current = progress
      const view = sampleLandingTransition(
        currentModel,
        progress,
        selectedMeshRef.current,
      )
      const perspectiveCamera = camera as PerspectiveCamera

      lockOrbitDistance(view, controls)
      perspectiveCamera.near = progress < 0.2 ? 0.02 : 0.01
      perspectiveCamera.far = 1000
      applyCameraView(view, perspectiveCamera, controls)
      onLandingProgressRef.current?.(progress)
    },
    [camera],
  )

  const stopLandingAutoplay = useCallback(() => {
    landingTweenRef.current?.kill()
    landingTweenRef.current = null
  }, [])

  const runLandingAutoplay = useCallback(
    (direction: LandingAutoplayDirection) => {
      if (!modelRef.current || !controlsRef.current) return

      stopLandingAutoplay()
      tweenRef.current?.kill()

      const target = direction === 'forward' ? 1 : 0
      const state = { progress: landingProgressRef.current }

      landingTweenRef.current = gsap.to(state, {
        progress: target,
        duration: LANDING_AUTOPLAY_DURATION,
        ease: LANDING_AUTOPLAY_EASE,
        onUpdate: () => {
          applyLandingProgress(state.progress)
        },
        onComplete: () => {
          applyLandingProgress(target)
          if (direction === 'forward') {
            onLandingForwardCompleteRef.current?.()
          } else {
            onLandingReverseCompleteRef.current?.()
          }
        },
      })
    },
    [applyLandingProgress, stopLandingAutoplay],
  )

  useEffect(() => {
    landingAutoplayRef.current = landingAutoplay

    if (!landingAutoplay) {
      stopLandingAutoplay()
      return
    }

    runLandingAutoplay(landingAutoplay)
  }, [landingAutoplay, runLandingAutoplay, stopLandingAutoplay])

  const animateToView = useCallback(
    (view: DroneCameraView, duration: number, ease: string) => {
      const controls = controlsRef.current
      if (!controls) return

      const perspectiveCamera = camera as PerspectiveCamera
      const upVector = view.up ?? new Vector3(0, 1, 0)

      tweenRef.current?.kill()

      const timeline = gsap.timeline({
        onUpdate: () => {
          perspectiveCamera.updateProjectionMatrix()
          controls.update()
        },
      })

      timeline.to(
        perspectiveCamera.up,
        {
          x: upVector.x,
          y: upVector.y,
          z: upVector.z,
          duration,
          ease,
        },
        0,
      )
      timeline.to(
        perspectiveCamera.position,
        {
          x: view.position.x,
          y: view.position.y,
          z: view.position.z,
          duration,
          ease,
        },
        0,
      )
      timeline.to(
        controls.target,
        {
          x: view.target.x,
          y: view.target.y,
          z: view.target.z,
          duration,
          ease,
        },
        0,
      )
      timeline.to(
        perspectiveCamera,
        {
          fov: view.fov,
          duration,
          ease,
        },
        0,
      )

      tweenRef.current = timeline
    },
    [camera],
  )

  useEffect(() => {
    activeViewRef.current = activeView
  }, [activeView])

  useEffect(() => {
    if (!views || !controlsRef.current || landingAutoplay) return

    const view = views[activeView]
    const controls = controlsRef.current
    const perspectiveCamera = camera as PerspectiveCamera

    tweenRef.current?.kill()

    if (isLockedView(activeView)) {
      lockOrbitDistance(view, controls)
    } else {
      unlockOrbitDistance(controls)
    }

    perspectiveCamera.near = activeView === 'gimbal-pov' ? 0.02 : 0.01
    perspectiveCamera.far = 1000

    if (!readyRef.current) {
      applyCameraView(view, perspectiveCamera, controls)
      readyRef.current = true
      onReady?.()
      return
    }

    if (isLandingSettledView(activeView, landingProgressRef.current)) {
      applyCameraView(view, perspectiveCamera, controls)
      return
    }

    animateToView(view, VIEW_CHANGE_DURATION, 'power2.inOut')
  }, [activeView, animateToView, camera, landingAutoplay, onReady, views])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls || !views) return

    const handleStart = () => {
      if (landingAutoplayRef.current) return
      tweenRef.current?.kill()
    }

    const handleEnd = () => {
      if (landingAutoplayRef.current) return
      if (!isLockedView(activeViewRef.current)) return

      const currentViews = viewsRef.current
      if (!currentViews) return

      const view = currentViews[activeViewRef.current]
      if (!view) return

      lockOrbitDistance(view, controls)
      animateToView(view, REST_SNAP_DURATION, 'power2.inOut')
    }

    controls.addEventListener('start', handleStart)
    controls.addEventListener('end', handleEnd)

    return () => {
      controls.removeEventListener('start', handleStart)
      controls.removeEventListener('end', handleEnd)
    }
  }, [animateToView, views])

  useEffect(() => {
    return () => {
      tweenRef.current?.kill()
      landingTweenRef.current?.kill()
    }
  }, [])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableRotate={!isMobileExperience()}
      enableZoom={!isMobileExperience() && activeView === 'overview' && !landingAutoplay}
      autoRotate={(activeView === 'overview' || activeView === 'front') && !landingAutoplay}
      autoRotateSpeed={activeView === 'front' ? 0.2 : 0.6}
    />
  )
}
