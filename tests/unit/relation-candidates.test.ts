import { describe, expect, it } from 'vitest'
import { getRelationCandidates } from '../../src/services/relationCandidates'
import type { Domain, KnowledgeItem, KnowledgeLink } from '../../src/types'

const date = '2026-07-27T00:00:00.000Z'
const domains: Domain[] = [
  { id: 'd1', name: '经济学', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: date, updatedAt: date },
  { id: 'd2', name: '写作', description: '', color: '#8A6B3D', icon: '✦', order: 1, createdAt: date, updatedAt: date },
]
const item = (id: string, domainId: string | null, title: string, understanding = '', updatedAt = date): KnowledgeItem => ({
  id, domainId, title, understanding, explanation: '', example: '', source: '', order: 0, createdAt: date, updatedAt,
})

describe('关联候选', () => {
  it('按标题、理解或领域搜索并排除自身和已有关系', () => {
    const current = item('current', 'd1', '损失厌恶')
    const target = item('target', 'd2', '论点与证据', '写作需要清楚的判断')
    const linked = item('linked', 'd1', '沉没成本')
    const links: KnowledgeLink[] = [{ id: 'l', sourceId: current.id, targetId: linked.id, type: '相关', note: '', createdAt: date }]
    const results = getRelationCandidates('写作', current, [current, target, linked], domains, links)
    expect(results.map((entry) => entry.item.id)).toEqual(['target'])
    expect(results[0]?.domainName).toBe('写作')
  })

  it('空查询时同领域优先并最多返回十二项', () => {
    const current = item('current', 'd1', '当前知识')
    const candidates = Array.from({ length: 15 }, (_, index) =>
      item(`k${index}`, index === 14 ? 'd1' : 'd2', `知识${index}`, '', `2026-07-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`))
    const results = getRelationCandidates('', current, [current, ...candidates], domains, [])
    expect(results).toHaveLength(12)
    expect(results[0]?.item.id).toBe('k14')
  })
})
