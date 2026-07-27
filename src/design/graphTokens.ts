export const graphTokens = {
  node: {
    domainSize: 124,
    knowledgeHeight: 44,
    externalHeight: 58,
    minGap: 40,
  },
  opacity: {
    membership: 0.24,
    external: 0.7,
    unrelated: 0.32,
  },
  motion: {
    hover: 140,
    focus: 260,
    relation: 280,
    viewport: 260,
  },
} as const

export function getGraphMotionPolicy(reduced: boolean) {
  return reduced
    ? { focusScale: 1, drawRelationPath: false, viewportDuration: 0, fadeDuration: 120 }
    : { focusScale: 1.05, drawRelationPath: true, viewportDuration: graphTokens.motion.viewport, fadeDuration: 200 }
}
