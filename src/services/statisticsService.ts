import type { KnowledgeSnapshot } from '../types'

export function getStatistics(snapshot: KnowledgeSnapshot) {
  const supplemented = new Set(snapshot.supplements.map((value) => value.knowledgeItemId))
  const crossDomainLinks = snapshot.links.filter((link) => {
    const source = snapshot.items.find((item) => item.id === link.sourceId)
    const target = snapshot.items.find((item) => item.id === link.targetId)
    return source && target && source.domainId !== target.domainId
  }).length
  return {
    domains: snapshot.domains.length,
    knowledgeItems: snapshot.items.length,
    supplements: snapshot.supplements.length,
    links: snapshot.links.length,
    supplementedItems: supplemented.size,
    crossDomainLinks,
  }
}
