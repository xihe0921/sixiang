import { describe, expect, it } from 'vitest'
import { domainSchema } from '../../src/schemas/entities'
import { buildDomainGraph, deterministicPosition } from '../../src/graph/graphData'
import { getStatistics } from '../../src/services/statisticsService'
import { searchKnowledge } from '../../src/services/searchService'
import type { Domain, KnowledgeItem, KnowledgeSnapshot } from '../../src/types'

const date = '2026-07-27T00:00:00.000Z'
const domain: Domain = { id: 'd1', name: '经济学', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: date, updatedAt: date }
const items: KnowledgeItem[] = [
  { id: 'k1', domainId: 'd1', title: '沉没成本', explanation: '无法收回的成本', understanding: '未来决策不应考虑它', example: '', source: '', order: 0, createdAt: date, updatedAt: date },
  { id: 'k2', domainId: 'd1', title: '机会成本', explanation: '放弃的最佳选择', understanding: '', example: '', source: '', order: 1, createdAt: date, updatedAt: date },
]

describe('核心纯函数', () => {
  it('拒绝不合法领域颜色', () => {
    expect(() => domainSchema.parse({ ...domain, color: 'red' })).toThrow()
  })

  it('相同输入生成相同节点位置', () => {
    expect(deterministicPosition('k1', 0, 2)).toEqual(deterministicPosition('k1', 0, 2))
    expect(buildDomainGraph(domain, items, []).nodes).toHaveLength(2)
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
