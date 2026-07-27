import type { DomainLayoutInput, GraphPoint, LayoutNodeInput, PositionedLayoutNode } from '../graphTypes'
import { resolveCollisions } from './collisionResolver'
import { stableRange } from './stableHash'

const DEFAULT_CENTER = { x: 420, y: 320 }
const SMALL_ANGLES: Record<number, number[]> = {
  1: [-34],
  2: [-138, 42],
  3: [-92, 28, 148],
  4: [-82, 8, 98, 188],
}

function toRadians(degrees: number) {
  return degrees * Math.PI / 180
}

function responsiveScale(viewportWidth = 1440) {
  if (viewportWidth < 768) return 0.76
  if (viewportWidth < 1024) return 0.84
  if (viewportWidth < 1280) return 0.92
  return 1
}

function positionNode(node: LayoutNodeInput, center: GraphPoint, angle: number, radiusX: number, radiusY: number, ring: number): PositionedLayoutNode {
  const point = {
    x: center.x + Math.cos(angle) * radiusX,
    y: center.y + Math.sin(angle) * radiusY,
  }
  return {
    ...node,
    position: { x: point.x - node.width / 2, y: point.y - node.height / 2 },
    angle,
    radius: Math.hypot(point.x - center.x, point.y - center.y),
    ring,
  }
}

function stableNodeOrder(nodes: LayoutNodeInput[]) {
  return [...nodes].sort((a, b) =>
    b.degree - a.degree ||
    b.updatedAt.localeCompare(a.updatedAt) ||
    a.id.localeCompare(b.id),
  )
}

function layoutSmall(nodes: LayoutNodeInput[], center: GraphPoint, scale: number) {
  const angles = SMALL_ANGLES[nodes.length]
  const radiusX = (nodes.length === 1 ? 205 : 220) * scale
  const radiusY = (nodes.length === 1 ? 165 : 176) * scale
  return nodes.map((node, index) => positionNode(node, center, toRadians(angles[index]), radiusX, radiusY, 1))
}

function layoutRing(nodes: LayoutNodeInput[], center: GraphPoint, scale: number, ring: number, radiusX: number, radiusY: number, startDegrees: number) {
  return nodes.map((node, index) => {
    const baseAngle = toRadians(startDegrees + index / nodes.length * 360)
    const angle = baseAngle + toRadians(stableRange(node.id, -6, 6, `angle-${ring}`))
    const radialJitter = stableRange(node.id, -12, 12, `radius-${ring}`)
    return positionNode(node, center, angle, (radiusX + radialJitter) * scale, (radiusY + radialJitter * 0.78) * scale, ring)
  })
}

function splitRings(nodes: LayoutNodeInput[]) {
  if (nodes.length <= 8) return [nodes]
  if (nodes.length <= 20) {
    const innerCount = Math.min(8, Math.max(4, Math.ceil(nodes.length * 0.42)))
    return [nodes.slice(0, innerCount), nodes.slice(innerCount)]
  }
  const rings: LayoutNodeInput[][] = []
  let cursor = 0
  let capacity = 6
  while (cursor < nodes.length) {
    rings.push(nodes.slice(cursor, cursor + capacity))
    cursor += capacity
    capacity += 3
  }
  return rings
}

function layoutOwnNodes(nodes: LayoutNodeInput[], center: GraphPoint, scale: number) {
  if (!nodes.length) return []
  if (nodes.length <= 4) return layoutSmall(nodes, center, scale)
  const ordered = stableNodeOrder(nodes)
  const rings = splitRings(ordered)
  const positioned = rings.flatMap((ringNodes, ringIndex) => {
    if (rings.length === 1) return layoutRing(ringNodes, center, scale, 1, 220, 170, -92)
    const radiusX = 205 + ringIndex * 155
    const radiusY = 158 + ringIndex * 120
    return layoutRing(ringNodes, center, scale, ringIndex + 1, radiusX, radiusY, -92 + ringIndex * 21)
  })
  return resolveCollisions(positioned, { center, gap: 14, iterations: 12 })
}

export function layoutDomainConstellation({ nodes, externalNodes, center = DEFAULT_CENTER, viewportWidth = 1440 }: DomainLayoutInput) {
  const scale = responsiveScale(viewportWidth)
  const own = layoutOwnNodes(nodes, center, scale)
  const outerRadius = own.length ? Math.max(...own.map((node) => node.radius)) : 190 * scale
  const externalRadius = outerRadius + Math.max(105, 132 * scale)
  const external = externalNodes.map((node, index) => {
    const baseAngle = 108 + index / Math.max(externalNodes.length, 1) * 144
    const angle = toRadians(baseAngle + stableRange(node.id, -6, 6, 'external-angle'))
    return positionNode(node, center, angle, externalRadius, externalRadius / 1.12, own.length ? Math.max(...own.map((value) => value.ring)) + 1 : 2)
  })
  return {
    center,
    nodes: own,
    externalNodes: resolveCollisions(external, { center, gap: 18, iterations: 10 }),
  }
}
