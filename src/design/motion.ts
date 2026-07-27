export const motionTokens = {
  duration: {
    instant: 80,
    fast: 120,
    normal: 180,
    panel: 220,
    focus: 280,
    relation: 360,
    entrance: 700,
  },
  easing: {
    standard: 'cubic-bezier(0.22, 1, 0.36, 1)',
    enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
  },
} as const

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const motionCssVariables = {
  '--motion-instant': `${motionTokens.duration.instant}ms`,
  '--motion-fast': `${motionTokens.duration.fast}ms`,
  '--motion-normal': `${motionTokens.duration.normal}ms`,
  '--motion-panel': `${motionTokens.duration.panel}ms`,
  '--motion-focus': `${motionTokens.duration.focus}ms`,
  '--motion-relation': `${motionTokens.duration.relation}ms`,
  '--motion-entrance': `${motionTokens.duration.entrance}ms`,
  '--ease-standard': motionTokens.easing.standard,
  '--ease-enter': motionTokens.easing.enter,
  '--ease-exit': motionTokens.easing.exit,
} as const
