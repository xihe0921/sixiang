import type { Domain } from '../../types'
import type { GraphPoint } from '../graphTypes'
import { stableRange } from './stableHash'

const SMALL_DOMAIN_ANGLES: Record<number, number[]> = {
  1: [-8],
  2: [-140, 40],
  3: [-92, 28, 148],
  4: [-82, 8, 98, 188],
}

export function layoutGlobalConstellation(domains: Domain[], center: GraphPoint = { x: 540, y: 360 }) {
  if (!domains.length) return new Map<string, GraphPoint>()
  const explicitAngles = SMALL_DOMAIN_ANGLES[domains.length]
  return new Map(domains.map((domain, index) => {
    const degrees = explicitAngles?.[index] ?? -92 + index / domains.length * 360
    const angle = (degrees + stableRange(domain.id, -4, 4, 'global-domain-angle')) * Math.PI / 180
    const radiusX = domains.length === 1 ? 0 : 330
    const radiusY = domains.length === 1 ? 0 : 235
    return [domain.id, {
      x: center.x + Math.cos(angle) * radiusX,
      y: center.y + Math.sin(angle) * radiusY,
    }]
  }))
}
