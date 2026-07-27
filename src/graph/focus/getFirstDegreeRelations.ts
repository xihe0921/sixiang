import type { KnowledgeLink } from '../../types'

export function getFirstDegreeRelations(selectedId: string, links: KnowledgeLink[]) {
  const seen = new Set<string>()
  return links.filter((link) => {
    if (link.sourceId === link.targetId) return false
    if (link.sourceId !== selectedId && link.targetId !== selectedId) return false
    const key = [link.sourceId, link.targetId].sort().join(':')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function getFirstDegreeIds(selectedId: string, links: KnowledgeLink[]) {
  return new Set(getFirstDegreeRelations(selectedId, links).map((link) =>
    link.sourceId === selectedId ? link.targetId : link.sourceId,
  ))
}
