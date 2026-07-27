import { describe, expect, it } from 'vitest'
import { domainSchema } from '../../src/schemas/entities'
import { buildDomainGraph, buildGlobalGraph, deterministicPosition } from '../../src/graph/graphData'
import { getStatistics } from '../../src/services/statisticsService'
import { searchKnowledge } from '../../src/services/searchService'
import type { Domain, KnowledgeItem, KnowledgeSnapshot } from '../../src/types'

const date = '2026-07-27T00:00:00.000Z'
const domain: Domain = { id: 'd1', name: '经济学', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: date, updatedAt: date }
const items: KnowledgeItem[] = [
  { id: 'k1', domainId: 'd1', title: '沉没成本', explanation: '无法收回的成本', understanding: '未来决策不应考虑它', example: '', source: '', order: 0, createdAt: date, updatedAt: date },
  { id: 'k2', domainId: 'd1', title: '机会成本', explanation: '放弃的最佳选择', understanding: '', example: '', source: '', order: 1, createdAt: date, updatedAt: date },
]
const otherDomain: Domain = { ...domain, id: 'd2', name: '社会学', color: '#3F7468', order: 1 }
const crossDomainItem: KnowledgeItem = { ...items[0], id: 'k3', domainId: 'd2', title: '习惯' }
const links = [
  { id: 'l1', sourceId: 'k1', targetId: 'k2', type: '相关' as const, note: '', createdAt: date },
  { id: 'l2', sourceId: 'k1', targetId: 'k3', type: '应用' as const, note: '', createdAt: date },
]

describe('核心纯函数', () => {
  it('拒绝不合法领域颜色', () => {
    expect(() => domainSchema.parse({ ...domain, color: 'red' })).toThrow()
  })

  it('相同输入生成相同节点位置', () => {
    expect(deterministicPosition('k1', 0, 2)).toEqual(deterministicPosition('k1', 0, 2))
    expect(buildDomainGraph(domain, items, []).nodes).toHaveLength(3)
  })

  it('全局星群同时包含领域中心和知识节点', () => {
    const graph = buildGlobalGraph([domain, otherDomain], [...items, crossDomainItem], links)
    expect(graph.nodes.filter((node) => node.type === 'domain')).toHaveLength(2)
    expect(graph.nodes.filter((node) => node.type === 'knowledge')).toHaveLength(3)
    expect(graph.edges.filter((edge) => edge.data?.kind === 'membership')).toHaveLength(3)
  })

  it('领域星群包含中心节点并把跨领域关联放在外围', () => {
    const graph = buildDomainGraph(domain, [...items, crossDomainItem], links, { selectedId: 'k1', domains: [domain, otherDomain] })
    expect(graph.nodes.some((node) => node.id === 'domain:d1')).toBe(true)
    expect(graph.nodes.find((node) => node.id === 'domain:d1')?.data.interactive).toBe(false)
    expect(graph.nodes.find((node) => node.id === 'k3')?.data.external).toBe(true)
    expect(graph.nodes.find((node) => node.id === 'k3')?.data.domainName).toBe('社会学')
  })

  it('聚焦只保留选中节点的一阶关系且不重排本域节点', () => {
    const defaultGraph = buildDomainGraph(domain, [...items, crossDomainItem], links, { domains: [domain, otherDomain] })
    const graph = buildDomainGraph(domain, [...items, crossDomainItem], links, { selectedId: 'k1', domains: [domain, otherDomain] })
    expect(graph.nodes.find((node) => node.id === 'k1')?.position).toEqual(defaultGraph.nodes.find((node) => node.id === 'k1')?.position)
    expect(graph.nodes.map((node) => node.id)).toContain('k3')
    expect(graph.edges.filter((edge) => edge.data?.kind === 'relation')).toHaveLength(2)
  })

  it('标题匹配优先于正文匹配', () => {
    const comparison = [{ ...items[1], title: '未来偏好' }]
    const results = searchKnowledge('未来', [items[0], ...comparison], [domain])
    expect(results.map((result) => result.item.title)).toEqual(['未来偏好', '沉没成本'])
  })

  it('统计二次补充的知识点去重', () => {
    const snapshot: KnowledgeSnapshot = {
      profile: null, domains: [domain], items,
      supplements: [
        { id: 's1', knowledgeItemId: 'k1', content: 'a', createdAt: date, updatedAt: date },
        { id: 's2', knowledgeItemId: 'k1', content: 'b', createdAt: date, updatedAt: date },
      ],
      links: [],
    }
    expect(getStatistics(snapshot).supplementedItems).toBe(1)
  })
})
