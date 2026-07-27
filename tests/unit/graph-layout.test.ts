import { describe, expect, it } from 'vitest'
import { layoutDomainConstellation } from '../../src/graph/layout/domainConstellationLayout'
import { getHandlePair } from '../../src/graph/layout/handleDirection'

const date = '2026-07-27T00:00:00.000Z'
const node = (index: number) => ({
  id: `k${index}`,
  label: `知识点${index}`,
  width: 136,
  height: 44,
  degree: index % 4,
  updatedAt: date,
})

const centerOf = (position: { x: number; y: number }, width = 136, height = 44) => ({
  x: position.x + width / 2,
  y: position.y + height / 2,
})

const radialDistance = (position: { x: number; y: number }, center: { x: number; y: number }) => {
  const point = centerOf(position)
  return Math.hypot(point.x - center.x, point.y - center.y)
}

describe('领域星群布局', () => {
  it('相同输入始终产生相同坐标', () => {
    const input = { nodes: Array.from({ length: 8 }, (_, index) => node(index)), externalNodes: [] }
    expect(layoutDomainConstellation(input)).toEqual(layoutDomainConstellation(input))
  })

  it('为零个知识点保留唯一领域中心', () => {
    const result = layoutDomainConstellation({ nodes: [], externalNodes: [] })
    expect(result.nodes).toEqual([])
    expect(result.center).toEqual({ x: 420, y: 320 })
  })

  it('一个知识点不会与领域中心形成水平直线', () => {
    const result = layoutDomainConstellation({ nodes: [node(0)], externalNodes: [] })
    const point = centerOf(result.nodes[0].position)
    expect(point.x).toBeGreaterThan(result.center.x)
    expect(Math.abs(point.y - result.center.y)).toBeGreaterThan(40)
  })

  it('两个知识点形成对角平衡而不是水平共线', () => {
    const result = layoutDomainConstellation({ nodes: [node(0), node(1)], externalNodes: [] })
    const [first, second] = result.nodes.map((value) => centerOf(value.position))
    expect(Math.sign(first.x - result.center.x)).not.toBe(Math.sign(second.x - result.center.x))
    expect(Math.sign(first.y - result.center.y)).not.toBe(Math.sign(second.y - result.center.y))
    expect(Math.abs(first.y - second.y)).toBeGreaterThan(100)
  })

  it('三个知识点分布在至少三个方向', () => {
    const result = layoutDomainConstellation({ nodes: [node(0), node(1), node(2)], externalNodes: [] })
    const quadrants = new Set(result.nodes.map(({ position }) => {
      const point = centerOf(position)
      return `${point.x >= result.center.x ? 'r' : 'l'}${point.y >= result.center.y ? 'b' : 't'}`
    }))
    expect(quadrants.size).toBe(3)
  })

  it('四个知识点覆盖领域中心四周', () => {
    const result = layoutDomainConstellation({ nodes: [node(0), node(1), node(2), node(3)], externalNodes: [] })
    const points = result.nodes.map(({ position }) => centerOf(position))
    expect(points.some((point) => point.x < result.center.x - 100)).toBe(true)
    expect(points.some((point) => point.x > result.center.x + 100)).toBe(true)
    expect(points.some((point) => point.y < result.center.y - 100)).toBe(true)
    expect(points.some((point) => point.y > result.center.y + 100)).toBe(true)
  })

  it('五到八个知识点形成单环且不会被压成横线', () => {
    const result = layoutDomainConstellation({ nodes: Array.from({ length: 6 }, (_, index) => node(index)), externalNodes: [] })
    const points = result.nodes.map(({ position }) => centerOf(position))
    const width = Math.max(...points.map((point) => point.x)) - Math.min(...points.map((point) => point.x))
    const height = Math.max(...points.map((point) => point.y)) - Math.min(...points.map((point) => point.y))
    expect(new Set(result.nodes.map((value) => value.ring))).toEqual(new Set([1]))
    expect(width / height).toBeLessThanOrEqual(1.45)
  })

  it('九个以上知识点形成错开的多环', () => {
    const result = layoutDomainConstellation({ nodes: Array.from({ length: 12 }, (_, index) => node(index)), externalNodes: [] })
    const distances = result.nodes.map(({ position }) => radialDistance(position, result.center))
    expect(Math.max(...distances) - Math.min(...distances)).toBeGreaterThan(80)
    expect(new Set(result.nodes.map((value) => value.ring)).size).toBeGreaterThanOrEqual(2)
  })

  it('碰撞修正后知识胶囊保持可读间距', () => {
    const result = layoutDomainConstellation({
      nodes: Array.from({ length: 21 }, (_, index) => ({ ...node(index), width: 180 })),
      externalNodes: [],
    })
    const boxes = result.nodes.map(({ position }) => ({ x: position.x, y: position.y, width: 180, height: 44 }))
    const overlappingPairs = boxes.flatMap((box, index) => boxes.slice(index + 1).filter((other) =>
      box.x < other.x + other.width + 12 &&
      box.x + box.width + 12 > other.x &&
      box.y < other.y + other.height + 12 &&
      box.y + box.height + 12 > other.y,
    ))
    expect(overlappingPairs).toHaveLength(0)
  })

  it('跨领域知识点始终位于本域星群外圈', () => {
    const result = layoutDomainConstellation({
      nodes: Array.from({ length: 6 }, (_, index) => node(index)),
      externalNodes: [{ ...node(9), id: 'external', width: 126, height: 58 }],
    })
    const ownRadius = Math.max(...result.nodes.map(({ position }) => radialDistance(position, result.center)))
    const external = result.externalNodes[0]
    expect(radialDistance(external.position, result.center)).toBeGreaterThan(ownRadius + 80)
  })

  it('根据节点相对位置选择四向 Handle', () => {
    expect(getHandlePair({ x: 0, y: 0 }, { x: 100, y: 20 })).toEqual({ sourceHandle: 'source-right', targetHandle: 'target-left' })
    expect(getHandlePair({ x: 0, y: 0 }, { x: 10, y: -100 })).toEqual({ sourceHandle: 'source-top', targetHandle: 'target-bottom' })
  })
})
