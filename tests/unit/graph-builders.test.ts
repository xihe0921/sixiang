import { describe, expect, it } from 'vitest'
import { buildDomainGraph } from '../../src/graph/graphData'
import type { Domain, KnowledgeItem, KnowledgeLink, Supplement } from '../../src/types'

const date = '2026-07-27T00:00:00.000Z'
const domain: Domain = { id: 'd1', name: '行为经济学', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: date, updatedAt: date }
const otherDomain: Domain = { ...domain, id: 'd2', name: '社会学', color: '#3F7468', icon: '◎' }
const thirdDomain: Domain = { ...domain, id: 'd3', name: '写作', color: '#8A6B3D', icon: '✦' }
const item = (id: string, domainId: string, title: string, order: number): KnowledgeItem => ({
  id, domainId, title, explanation: '', understanding: '', example: '', source: '', order, createdAt: date, updatedAt: date,
})
const items = [
  item('k1', 'd1', '损失厌恶', 0),
  item('k2', 'd1', '沉没成本', 1),
  item('k3', 'd1', '锚定效应', 2),
  item('k4', 'd2', '上下文窗口', 0),
  item('k5', 'd3', '论点与证据', 0),
]
const links: KnowledgeLink[] = [
  { id: 'l1', sourceId: 'k1', targetId: 'k2', type: '相关', note: '', createdAt: date },
  { id: 'l2', sourceId: 'k1', targetId: 'k4', type: '应用', note: '', createdAt: date },
  { id: 'l3', sourceId: 'k2', targetId: 'k5', type: '前置', note: '', createdAt: date },
  { id: 'duplicate', sourceId: 'k2', targetId: 'k1', type: '相关', note: '', createdAt: date },
  { id: 'self', sourceId: 'k1', targetId: 'k1', type: '相关', note: '', createdAt: date },
]
const supplements: Supplement[] = [
  { id: 's1', knowledgeItemId: 'k1', content: '补充', createdAt: date, updatedAt: date },
]

describe('领域图谱构图', () => {
  it('默认只生成本域节点与归属线', () => {
    const graph = buildDomainGraph(domain, items, links, { domains: [domain, otherDomain, thirdDomain], supplements })
    expect(graph.nodes.map((node) => node.id)).toEqual(expect.arrayContaining(['domain:d1', 'k1', 'k2', 'k3']))
    expect(graph.nodes.map((node) => node.id)).not.toContain('k4')
    expect(graph.nodes.map((node) => node.id)).not.toContain('k5')
    expect(graph.edges).toHaveLength(3)
    expect(graph.edges.every((edge) => edge.data?.kind === 'membership')).toBe(true)
  })

  it('聚焦时只加入选中节点的一阶关系与直接跨域节点', () => {
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k1', domains: [domain, otherDomain, thirdDomain], supplements })
    const relationEdges = graph.edges.filter((edge) => edge.data?.kind === 'relation')
    expect(graph.nodes.map((node) => node.id)).toContain('k4')
    expect(graph.nodes.map((node) => node.id)).not.toContain('k5')
    expect(relationEdges).toHaveLength(2)
    expect(relationEdges.map((edge) => new Set([edge.source, edge.target]))).toEqual(
      expect.arrayContaining([new Set(['k1', 'k2']), new Set(['k1', 'k4'])]),
    )
  })

  it('自关联与反向重复关系不会生成重复边', () => {
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k1', domains: [domain, otherDomain, thirdDomain] })
    const relationEdges = graph.edges.filter((edge) => edge.data?.kind === 'relation')
    expect(relationEdges.some((edge) => edge.source === edge.target)).toBe(false)
    expect(relationEdges.filter((edge) => [edge.source, edge.target].sort().join(':') === 'k1:k2')).toHaveLength(1)
  })

  it('进入与退出聚焦不会重新排列本域节点', () => {
    const defaultGraph = buildDomainGraph(domain, items, links, { domains: [domain, otherDomain, thirdDomain] })
    const focusedGraph = buildDomainGraph(domain, items, links, { selectedId: 'k1', domains: [domain, otherDomain, thirdDomain] })
    const defaultPositions = Object.fromEntries(defaultGraph.nodes.filter((node) => node.id.startsWith('k')).map((node) => [node.id, node.position]))
    const focusedPositions = Object.fromEntries(focusedGraph.nodes.filter((node) => ['k1', 'k2', 'k3'].includes(node.id)).map((node) => [node.id, node.position]))
    expect(focusedPositions).toEqual(defaultPositions)
  })

  it('节点信息使用真实领域、明确数量和补充统计', () => {
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k1', domains: [domain, otherDomain, thirdDomain], supplements })
    expect(graph.nodes.find((node) => node.id === 'domain:d1')?.data.knowledgeCount).toBe(3)
    expect(graph.nodes.find((node) => node.id === 'k1')?.data.supplementCount).toBe(1)
    expect(graph.nodes.find((node) => node.id === 'k4')?.data.domainName).toBe('社会学')
  })

  it('边的 Handle 与节点相对方向一致', () => {
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k1', domains: [domain, otherDomain, thirdDomain] })
    const membership = graph.edges.find((edge) => edge.target === 'k1')
    expect(membership?.sourceHandle).toMatch(/^source-(top|right|bottom|left)$/)
    expect(membership?.targetHandle).toMatch(/^target-(top|right|bottom|left)$/)
    expect(membership?.sourceHandle?.replace('source-', '')).not.toBe(membership?.targetHandle?.replace('target-', ''))
  })

  it('穿过领域中心的知识关系使用更大的绕行偏移', () => {
    const graph = buildDomainGraph(domain, items.slice(0, 2), [links[0]], { selectedId: 'k1', domains: [domain] })
    const center = graph.center
    const relation = graph.edges.find((edge) => edge.data?.kind === 'relation' && [edge.source, edge.target].includes('k2'))
    const source = graph.nodes.find((node) => node.id === relation?.source)!
    const target = graph.nodes.find((node) => node.id === relation?.target)!
    const sourceCenter = { x: source.position.x + Number(source.width) / 2, y: source.position.y + Number(source.height) / 2 }
    const targetCenter = { x: target.position.x + Number(target.width) / 2, y: target.position.y + Number(target.height) / 2 }
    const area = Math.abs((targetCenter.x - sourceCenter.x) * (sourceCenter.y - center.y) - (sourceCenter.x - center.x) * (targetCenter.y - sourceCenter.y))
    const distance = area / Math.hypot(targetCenter.x - sourceCenter.x, targetCenter.y - sourceCenter.y)
    expect(distance).toBeLessThan(80)
    expect(Math.abs(Number(relation?.data?.routeOffset))).toBeGreaterThan(90)
  })

  it('前置关系使用轻量方向箭头而相关关系不使用箭头', () => {
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k2', domains: [domain, otherDomain, thirdDomain] })
    expect(graph.edges.find((edge) => edge.data?.relationType === '前置')?.markerEnd).toBeTruthy()
    expect(graph.edges.find((edge) => edge.data?.relationType === '相关')?.markerEnd).toBeUndefined()
  })
})
