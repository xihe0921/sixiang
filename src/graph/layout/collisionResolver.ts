import type { GraphPoint, PositionedLayoutNode } from '../graphTypes'

type CollisionOptions = {
  center: GraphPoint
  gap?: number
  iterations?: number
}

function overlaps(a: PositionedLayoutNode, b: PositionedLayoutNode, gap: number) {
  return (
    a.position.x < b.position.x + b.width + gap &&
    a.position.x + a.width + gap > b.position.x &&
    a.position.y < b.position.y + b.height + gap &&
    a.position.y + a.height + gap > b.position.y
  )
}

function atPolar(node: PositionedLayoutNode, center: GraphPoint, radius: number, angle: number) {
  return {
    ...node,
    radius,
    angle,
    position: {
      x: center.x + Math.cos(angle) * radius - node.width / 2,
      y: center.y + Math.sin(angle) * radius - node.height / 2,
    },
  }
}

export function resolveCollisions(nodes: PositionedLayoutNode[], { center, gap = 14, iterations = 12 }: CollisionOptions) {
  let result = nodes.map((node) => ({ ...node, position: { ...node.position } }))
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    let changed = false
    result = result.map((node, index) => {
      const collisions = result.slice(0, index).filter((candidate) => overlaps(node, candidate, gap))
      if (!collisions.length) return node
      changed = true
      const direction = index % 2 === 0 ? 1 : -1
      const angle = node.angle + direction * (Math.PI / 180) * (2.5 + iteration * 0.75)
      const radius = node.radius + 18 + iteration * 5
      return atPolar(node, center, radius, angle)
    })
    if (!changed) break
  }
  return result
}
