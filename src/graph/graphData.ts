import type { Edge, Node } from '@xyflow/react'
import type { Domain, KnowledgeItem, KnowledgeLink } from '../types'

function hash(value: string) {
  let result = 2166136261
  for (const character of value) result = Math.imul(result ^ character.charCodeAt(0), 16777619)
  return result >>> 0
}

export function deterministicPosition(id: string, index: number, total: number) {
  const angle = (index / Math.max(total, 1)) * Math.PI * 2 + (hash(id) % 31) / 100
  const radius = 150 + (hash(id) % 95)
  return { x: 330 + Math.cos(angle) * radius, y: 240 + Math.sin(angle) * radius }
}

export function buildDomainGraph(domain: Domain, items: KnowledgeItem[], links: KnowledgeLink[]) {
  const filtered = items.filter((item) => item.domainId === domain.id)
  const ids = new Set(filtered.map((item) => item.id))
  const nodes: Node[] = filtered.map((item, index) => ({
    id: item.id,
    type: 'knowledge',
    position: deterministicPosition(item.id, index, filtered.length),
    data: { label: item.title, color: domain.color },
  }))
  const edges: Edge[] = links.filter((link) => ids.has(link.sourceId) && ids.has(link.targetId)).map((link) => ({
    id: link.id,
    source: link.sourceId,
    target: link.targetId,
    label: link.type,
  }))
  return { nodes, edges }
}

export function buildGlobalGraph(domains: Domain[], items: KnowledgeItem[], links: KnowledgeLink[]) {
  const nodes: Node[] = domains.map((domain, index) => {
    const count = items.filter((item) => item.domainId === domain.id).length
    return {
      id: domain.id,
      type: 'domain',
      position: deterministicPosition(domain.id, index, domains.length),
      data: { label: domain.name, count, color: domain.color, icon: domain.icon },
    }
  })
  const seen = new Set<string>()
  const edges: Edge[] = []
  for (const link of links) {
    const sourceDomain = items.find((item) => item.id === link.sourceId)?.domainId
    const targetDomain = items.find((item) => item.id === link.targetId)?.domainId
    if (!sourceDomain || !targetDomain || sourceDomain === targetDomain) continue
    const key = [sourceDomain, targetDomain].sort().join(':')
    if (!seen.has(key)) {
      seen.add(key)
      edges.push({ id: key, source: sourceDomain, target: targetDomain })
    }
  }
  return { nodes, edges }
}
