import { stableRange } from './layout/stableHash'

export { buildDomainGraph, type GraphLayoutMode, type GraphOptions } from './builders/buildDomainGraph'
export { buildGlobalGraph } from './builders/buildGlobalGraph'

export function deterministicPosition(id: string, index: number, total: number, center = { x: 360, y: 250 }, radiusBase = 170) {
  const angle = index / Math.max(total, 1) * Math.PI * 2 + stableRange(id, -0.08, 0.08, 'legacy-position')
  const radius = radiusBase + stableRange(id, -12, 12, 'legacy-radius')
  return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }
}
