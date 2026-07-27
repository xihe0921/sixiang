import type { Edge, Node } from '@xyflow/react'
import type { Domain, KnowledgeItem, KnowledgeLink, RelationType } from '../types'

export type GraphLayoutMode = 'constellation' | 'relations'
type GraphOptions = { mode?: GraphLayoutMode; selectedId?: string | null; domains?: Domain[] }

function hash(value: string) {
  let result = 2166136261
  for (const character of value) result = Math.imul(result ^ character.charCodeAt(0), 16777619)
  return result >>> 0
}

export function deterministicPosition(id: string, index: number, total: number, center = { x: 360, y: 250 }, radiusBase = 170) {
  const angle = (index / Math.max(total, 1)) * Math.PI * 2 + (hash(id) % 31) / 100
  const radius = radiusBase + (hash(id) % 42)
  return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }
}

function relationClass(type: RelationType) {
  return `relation-${type === '前置' ? 'prerequisite' : type === '应用' ? 'application' : type === '对比' ? 'contrast' : type === '因果' ? 'causal' : 'related'}`
}

function relationCounts(links: KnowledgeLink[]) {
  const counts = new Map<string, number>()
  links.forEach((link) => {
    counts.set(link.sourceId, (counts.get(link.sourceId) ?? 0) + 1)
    counts.set(link.targetId, (counts.get(link.targetId) ?? 0) + 1)
  })
  return counts
}

function knowledgeNode(item: KnowledgeItem, domain: Domain, position: { x: number; y: number }, counts: Map<string, number>, external = false): Node {
  return {
    id: item.id,
    type: 'knowledge',
    position,
    data: {
      label: item.title,
      color: domain.color,
      domainName: domain.name,
      external,
      relationCount: counts.get(item.id) ?? 0,
    },
  }
}

function relationEdges(links: KnowledgeLink[], visibleIds: Set<string>): Edge[] {
  return links.filter((link) => visibleIds.has(link.sourceId) && visibleIds.has(link.targetId)).map((link) => ({
    id: link.id,
    source: link.sourceId,
    target: link.targetId,
    className: relationClass(link.type),
    data: { kind: 'relation', relationType: link.type },
    label: undefined,
  }))
}

function relationGraph(items: KnowledgeItem[], domains: Domain[], links: KnowledgeLink[], selectedId: string, counts: Map<string, number>) {
  const adjacency = new Map<string, Set<string>>()
  links.forEach((link) => {
    if (!adjacency.has(link.sourceId)) adjacency.set(link.sourceId, new Set())
    if (!adjacency.has(link.targetId)) adjacency.set(link.targetId, new Set())
    adjacency.get(link.sourceId)?.add(link.targetId)
    adjacency.get(link.targetId)?.add(link.sourceId)
  })
  const first = [...(adjacency.get(selectedId) ?? [])]
  const firstSet = new Set(first)
  const second = [...new Set(first.flatMap((id) => [...(adjacency.get(id) ?? [])]))].filter((id) => id !== selectedId && !firstSet.has(id))
  const visibleIds = new Set([selectedId, ...first, ...second])
  const visible = items.filter((item) => visibleIds.has(item.id))
  const nodes = visible.map((item) => {
    const domain = domains.find((value) => value.id === item.domainId)
    const ring = item.id === selectedId ? 0 : firstSet.has(item.id) ? 1 : 2
    const peers = ring === 1 ? first : second
    const index = Math.max(0, peers.indexOf(item.id))
    const position = ring === 0 ? { x: 360, y: 250 } : deterministicPosition(item.id, index, peers.length, { x: 360, y: 250 }, ring === 1 ? 170 : 300)
    return knowledgeNode(item, domain!, position, counts, false)
  })
  return { nodes, edges: relationEdges(links, visibleIds) }
}

export function buildDomainGraph(domain: Domain, items: KnowledgeItem[], links: KnowledgeLink[], options: GraphOptions = {}) {
  const own = items.filter((item) => item.domainId === domain.id)
  const ownIds = new Set(own.map((item) => item.id))
  const externalIds = new Set(links.flatMap((link) => {
    if (ownIds.has(link.sourceId) && !ownIds.has(link.targetId)) return [link.targetId]
    if (ownIds.has(link.targetId) && !ownIds.has(link.sourceId)) return [link.sourceId]
    return []
  }))
  const external = items.filter((item) => externalIds.has(item.id))
  const visibleItems = [...own, ...external]
  const domains = options.domains ?? [domain]
  const counts = relationCounts(links)
  if (options.mode === 'relations' && options.selectedId) return relationGraph(items, domains, links, options.selectedId, counts)
  const center = { x: 360, y: 250 }
  const nodes: Node[] = [{
    id: `domain:${domain.id}`,
    type: 'domain',
    position: center,
    data: { label: domain.name, count: own.length, color: domain.color, icon: domain.icon, interactive: false },
  }]
  own.forEach((item, index) => nodes.push(knowledgeNode(item, domain, deterministicPosition(item.id, index, own.length, center, 185), counts)))
  external.forEach((item, index) => {
    const itemDomain = items.find((value) => value.id === item.id)?.domainId
    const sourceDomain = itemDomain === domain.id ? domain : domains.find((value) => value.id === itemDomain) ?? { ...domain, id: itemDomain ?? '', name: '其他领域', color: '#7A7D75' }
    nodes.push(knowledgeNode(item, sourceDomain, deterministicPosition(item.id, index, external.length, center, 330), counts, true))
  })
  const edges: Edge[] = own.map((item) => ({
    id: `membership:${domain.id}:${item.id}`,
    source: `domain:${domain.id}`,
    target: item.id,
    className: 'membership-edge',
    data: { kind: 'membership' },
  }))
  const visibleIds = new Set(visibleItems.map((item) => item.id))
  return { nodes, edges: [...edges, ...relationEdges(links, visibleIds)] }
}

export function buildGlobalGraph(domains: Domain[], items: KnowledgeItem[], links: KnowledgeLink[], options: GraphOptions = {}) {
  const counts = relationCounts(links)
  if (options.mode === 'relations' && options.selectedId) return relationGraph(items, domains, links, options.selectedId, counts)
  const centers = new Map<string, { x: number; y: number }>()
  domains.forEach((domain, index) => centers.set(domain.id, deterministicPosition(domain.id, index, domains.length, { x: 520, y: 330 }, 245)))
  const nodes: Node[] = []
  const edges: Edge[] = []
  domains.forEach((domain) => {
    const center = centers.get(domain.id)!
    const domainItems = items.filter((item) => item.domainId === domain.id)
    nodes.push({ id: `domain:${domain.id}`, type: 'domain', position: center, data: { label: domain.name, count: domainItems.length, color: domain.color, icon: domain.icon, domainId: domain.id, interactive: true } })
    domainItems.forEach((item, index) => {
      nodes.push(knowledgeNode(item, domain, deterministicPosition(item.id, index, domainItems.length, center, 135), counts))
      edges.push({ id: `membership:${domain.id}:${item.id}`, source: `domain:${domain.id}`, target: item.id, className: 'membership-edge', data: { kind: 'membership' } })
    })
  })
  return { nodes, edges: [...edges, ...relationEdges(links, new Set(items.map((item) => item.id)))] }
}
