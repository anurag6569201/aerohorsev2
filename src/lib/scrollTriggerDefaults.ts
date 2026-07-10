import { gsap, ScrollTrigger as ST } from './gsap'
import { getMobileScrubValue } from './device'

type ScrollTriggerVars = NonNullable<Parameters<typeof ST.create>[0]>

/** Force every scrub timeline to match its current ScrollTrigger progress. */
export function syncScrollAnimations() {
  ST.update()
  ST.getAll().forEach((trigger) => {
    // Only scrub-linked timelines should track the scroll position. One-shot
    // reveal fades (revealScrollTrigger) have no scrub, and force-syncing their
    // progress here would drag them back toward their hidden opacity:0 start
    // on every scroll settle / refresh — leaving content permanently invisible.
    if (trigger.animation && trigger.vars.scrub != null) {
      trigger.animation.progress(trigger.progress)
    }
  })
}

/**
 * Scrub config that snaps to the correct end/start state when a section is
 * scrolled past quickly — prevents opacity:0 elements staying hidden.
 */
export function scrubScrollTrigger(
  scrub: number,
  extra: ScrollTriggerVars = {},
): ScrollTriggerVars {
  const { onLeave, onLeaveBack, onEnter, onEnterBack, ...rest } = extra

  return {
    scrub: getMobileScrubValue(scrub),
    invalidateOnRefresh: true,
    ...rest,
    onEnter: (self) => {
      if (self.animation) {
        self.animation.progress(self.progress)
      }
      onEnter?.(self)
    },
    onEnterBack: (self) => {
      if (self.animation) {
        self.animation.progress(self.progress)
      }
      onEnterBack?.(self)
    },
    onLeave: (self) => {
      if (self.direction === 1 && self.animation) {
        self.animation.progress(1)
      }
      onLeave?.(self)
    },
    onLeaveBack: (self) => {
      if (self.direction === -1 && self.animation) {
        self.animation.progress(0)
      }
      onLeaveBack?.(self)
    },
  }
}

/** One-shot reveal triggers for simple fade/slide-in elements. */
export function revealScrollTrigger(extra: ScrollTriggerVars = {}): ScrollTriggerVars {
  return {
    start: 'top 90%',
    toggleActions: 'play none none none',
    once: true,
    invalidateOnRefresh: true,
    ...extra,
  }
}

/** If a reveal element is already in view (fast scroll), show it immediately. */
export function ensureRevealVisible(
  element: HTMLElement,
  revealedVars: gsap.TweenVars,
  hiddenVars: gsap.TweenVars = { opacity: 0 },
) {
  const applyRevealed = () => gsap.set(element, revealedVars)
  const applyHidden = () => gsap.set(element, hiddenVars)

  ST.create({
    trigger: element,
    start: 'top 92%',
    onRefresh(self) {
      if (self.progress > 0) {
        applyRevealed()
      } else {
        applyHidden()
      }
    },
  })
}
