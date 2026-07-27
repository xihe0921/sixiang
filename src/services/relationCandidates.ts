import type { Domain, KnowledgeItem, KnowledgeLink } from '../types'

export interface RelationCandidate {
  item: KnowledgeItem
  domainName: string
}

export function getRelationCandidates(
  query: string,
  current: KnowledgeItem,
  items: KnowledgeItem[],
  domains: Domain[],
  links: KnowledgeLink[],
): RelationCandidate[] {
  const linkedIds = new Set(links.flatMap((link) => {
    if (link.sourceId === current.id) return [link.targetId]
    if (link.targetId === current.id) return [link.sourceId]
    return []
  }))
  const needle = query.trim().toLocaleLowerCase('zh-CN')
  return items
    .filter((item) => item.id !== current.id && !linkedIds.has(item.id))
    .map((item) => ({
      item,
      domainName: domains.find((domain) => domain.id === item.domainId)?.name ?? '待归类',
    }))
    .filter(({ item, domainName }) => !needle || [item.title, item.understanding, domainName]
      .some((value) => value.toLocaleLowerCase('zh-CN').includes(needle)))
    .sort((a, b) => {
      const sameA = a.item.domainId === current.domainId ? 1 : 0
      const sameB = b.item.domainId === current.domainId ? 1 : 0
      return sameB - sameA || b.item.updatedAt.localeCompare(a.item.updatedAt)
    })
    .slice(0, 12)
}
