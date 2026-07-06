export const MOBILE_BREAKPOINT = 768

/** Phones and coarse-pointer touch devices (not desktop). */
export function isMobileExperience(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches ||
    window.matchMedia('(pointer: coarse)').matches
  )
}

/** Pinned-section scroll length scaled down on mobile to reduce blank spacer gaps. */
export function getSectionScrollDistance(
  viewportHeightMultiplier: number,
  reducedMotion = false,
): number {
  if (reducedMotion) return 0
  const mobileScale = isMobileExperience() ? 0.55 : 1
  return Math.round(window.innerHeight * viewportHeightMultiplier * mobileScale)
}

/** Snappier scrub on touch — heavy scrub values feel laggy on phones. */
export function getMobileScrubValue(desktopScrub: number): number {
  return isMobileExperience() ? Math.min(0.35, desktopScrub * 0.3) : desktopScrub
}

export const MOBILE_VIDEO_SCROLL_SCALE = 0.42
