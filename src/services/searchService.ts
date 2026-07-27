import type { Domain, KnowledgeItem } from '../types'

export interface SearchResult {
  item: KnowledgeItem
  domain?: Domain
  score: number
  excerpt: string
}

export function searchKnowledge(query: string, items: KnowledgeItem[], domains: Domain[]): SearchResult[] {
  const needle = query.trim().toLocaleLowerCase('zh-CN')
  if (!needle) return []
  return items
    .map((item) => {
      const fields = [item.title, item.understanding, item.explanation, item.example, item.source]
      const lower = fields.map((field) => field.toLocaleLowerCase('zh-CN'))
      const titleMatch = lower[0].includes(needle)
      const index = lower.findIndex((field) => field.includes(needle))
      return {
        item,
        domain: domains.find((domain) => domain.id === item.domainId),
        score: titleMatch ? 100 : index >= 0 ? 50 - index : 0,
        excerpt: titleMatch
          ? (item.understanding || item.explanation || item.example || item.source).slice(0, 120)
          : index >= 0 ? fields[index].slice(0, 120) : '',
      }
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || b.item.updatedAt.localeCompare(a.item.updatedAt))
}
