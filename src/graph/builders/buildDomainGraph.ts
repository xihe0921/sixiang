import { MarkerType, type Edge, type Node } from '@xyflow/react'
import type { Domain, KnowledgeItem, KnowledgeLink, Supplement } from '../../types'
import type { GraphEdgeData, GraphNodeData, GraphPoint, LayoutNodeInput, PositionedLayoutNode } from '../graphTypes'
import { getFirstDegreeIds, getFirstDegreeRelations } from '../focus/getFirstDegreeRelations'
import { layoutDomainConstellation } from '../layout/domainConstellationLayout'
import { getHandlePair } from '../layout/handleDirection'
import { stableRange } from '../layout/stableHash'

export type GraphLayoutMode = 'constellation' | 'relations'
export type GraphOptions = {
  mode?: GraphLayoutMode
  selectedId?: string | null
  domains?: Domain[]
  supplements?: Supplement[]
  viewportWidth?: number
}

const DOMAIN_SIZE = 124

function estimateKnowledgeSize(item: KnowledgeItem, external = false) {
  const characters = Array.from(item.title).length
  return {
    width: Math.max(external ? 118 : 124, Math.min(external ? 192 : 210, 70 + characters * 15)),
    height: external ? 58 : 44,
  }
}

function uniqueRelationCounts(links: KnowledgeLink[]) {
  const neighbors = new Map<string, Set<string>>()
  links.forEach((link) => {
    if (link.sourceId === link.targetId) return
    if (!neighbors.has(link.sourceId)) neighbors.set(link.sourceId, new Set())
    if (!neighbors.has(link.targetId)) neighbors.set(link.targetId, new Set())
    neighbors.get(link.sourceId)?.add(link.targetId)
    neighbors.get(link.targetId)?.add(link.sourceId)
  })
  return new Map([...neighbors].map(([id, values]) => [id, values.size]))
}

function supplementCounts(supplements: Supplement[]) {
  const counts = new Map<string, number>()
  supplements.forEach((supplement) => counts.set(supplement.knowledgeItemId, (counts.get(supplement.knowledgeItemId) ?? 0) + 1))
  return counts
}

function toLayoutNode(item: KnowledgeItem, relationCount: number, external = false): LayoutNodeInput {
  return {
    id: item.id,
    label: item.title,
    ...estimateKnowledgeSize(item, external),
    degree: relationCount,
    updatedAt: item.updatedAt,
  }
}

function centerOf(node: PositionedLayoutNode): GraphPoint {
  return { x: node.position.x + node.width / 2, y: node.position.y + node.height / 2 }
}

function toKnowledgeNode(
  positioned: PositionedLayoutNode,
  item: KnowledgeItem,
  domain: Domain,
  relationCount: number,
  supplementCount: number,
  external: boolean,
): Node<GraphNodeData> {
  return {
    id: item.id,
    type: external ? 'externalKnowledge' : 'knowledge',
    position: positioned.position,
    width: positioned.width,
    height: positioned.height,
    data: {
      kind: external ? 'external' : 'knowledge',
      external,
      label: item.title,
      color: domain.color,
      domainId: domain.id,
      domainName: domain.name,
      relationCount,
      supplementCount,
      updatedAt: item.updatedAt,
    },
  }
}

function membershipEdge(domain: Domain, node: PositionedLayoutNode, center: GraphPoint): Edge<GraphEdgeData> {
  const handles = getHandlePair(center, centerOf(node))
  return {
    id: `membership:${domain.id}:${node.id}`,
    source: `domain:${domain.id}`,
    target: node.id,
    sourceHandle: handles.sourceHandle,
    targetHandle: handles.targetHandle,
    type: 'membership',
    data: { kind: 'membership' },
    className: 'membership-edge',
  }
}

function relationClass(type: KnowledgeLink['type']) {
  return `relation-${type === '前置' ? 'prerequisite' : type === '应用' ? 'application' : type === '对比' ? 'contrast' : type === '因果' ? 'causal' : 'related'}`
}

function distanceToSegment(point: GraphPoint, start: GraphPoint, end: GraphPoint) {
  const deltaX = end.x - start.x
  const deltaY = end.y - start.y
  const lengthSquared = deltaX * deltaX + deltaY * deltaY
  if (!lengthSquared) return Math.hypot(point.x - start.x, point.y - start.y)
  const projection = Math.max(0, Math.min(1, ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / lengthSquared))
  const nearest = { x: start.x + projection * deltaX, y: start.y + projection * deltaY }
  return Math.hypot(point.x - nearest.x, point.y - nearest.y)
}

function relationEdge(link: KnowledgeLink, source: PositionedLayoutNode, target: PositionedLayoutNode, domainCenter: GraphPoint): Edge<GraphEdgeData> {
  const sourceCenter = centerOf(source)
  const targetCenter = centerOf(target)
  const handles = getHandlePair(sourceCenter, targetCenter)
  const direction = stableRange(link.id, 0, 1, 'route-direction') >= 0.5 ? 1 : -1
  const crossesDomain = distanceToSegment(domainCenter, sourceCenter, targetCenter) < DOMAIN_SIZE * 0.68
  const routeMagnitude = crossesDomain
    ? stableRange(link.id, 104, 126, 'route-around-domain')
    : stableRange(link.id, 24, 40, 'route-offset')
  return {
    id: `relation:${link.id}`,
    source: link.sourceId,
    target: link.targetId,
    sourceHandle: handles.sourceHandle,
    targetHandle: handles.targetHandle,
    type: 'relation',
    markerEnd: link.type === '前置' || link.type === '因果'
      ? { type: MarkerType.ArrowClosed, width: 12, height: 12, color: '#727970' }
      : undefined,
    data: {
      kind: 'relation',
      relationType: link.type,
      relationLabel: link.type,
      routeOffset: direction * routeMagnitude,
    },
    className: relationClass(link.type),
  }
}

export function buildDomainGraph(
  domain: Domain,
  items: KnowledgeItem[],
  links: KnowledgeLink[],
  options: GraphOptions = {},
) {
  const domains = options.domains ?? [domain]
  const own = items.filter((item) => item.domainId === domain.id)
  const relationCounts = uniqueRelationCounts(links)
  const supplementCountMap = supplementCounts(options.supplements ?? [])
  const firstDegreeIds = options.selectedId ? getFirstDegreeIds(options.selectedId, links) : new Set<string>()
  const external = options.selectedId
    ? items.filter((item) => item.domainId !== domain.id && firstDegreeIds.has(item.id) && domains.some((candidate) => candidate.id === item.domainId))
    : []
  const layout = layoutDomainConstellation({
    nodes: own.map((item) => toLayoutNode(item, relationCounts.get(item.id) ?? 0)),
    externalNodes: external.map((item) => toLayoutNode(item, relationCounts.get(item.id) ?? 0, true)),
    viewportWidth: options.viewportWidth,
  })
  const ownPositions = new Map(layout.nodes.map((node) => [node.id, node]))
  const externalPositions = new Map(layout.externalNodes.map((node) => [node.id, node]))
  const positionedById = new Map([...ownPositions, ...externalPositions])
  const graphNodes: Node<GraphNodeData>[] = [{
    id: `domain:${domain.id}`,
    type: 'domain',
    position: { x: layout.center.x - DOMAIN_SIZE / 2, y: layout.center.y - DOMAIN_SIZE / 2 },
    width: DOMAIN_SIZE,
    height: DOMAIN_SIZE,
    data: {
      kind: 'domain',
      label: domain.name,
      color: domain.color,
      domainId: domain.id,
      domainName: domain.name,
      relationCount: 0,
      supplementCount: 0,
      updatedAt: domain.updatedAt,
      icon: domain.icon,
      knowledgeCount: own.length,
      count: own.length,
      interactive: false,
    },
  }]
  own.forEach((item) => {
    const positioned = ownPositions.get(item.id)
    if (positioned) graphNodes.push(toKnowledgeNode(positioned, item, domain, relationCounts.get(item.id) ?? 0, supplementCountMap.get(item.id) ?? 0, false))
  })
  external.forEach((item) => {
    const positioned = externalPositions.get(item.id)
    const itemDomain = domains.find((candidate) => candidate.id === item.domainId)
    if (positioned && itemDomain) graphNodes.push(toKnowledgeNode(positioned, item, itemDomain, relationCounts.get(item.id) ?? 0, supplementCountMap.get(item.id) ?? 0, true))
  })
  const graphEdges: Edge<GraphEdgeData>[] = layout.nodes.map((node) => membershipEdge(domain, node, layout.center))
  if (options.selectedId) {
    getFirstDegreeRelations(options.selectedId, links).forEach((link) => {
      const source = positionedById.get(link.sourceId)
      const target = positionedById.get(link.targetId)
      if (source && target) graphEdges.push(relationEdge(link, source, target, layout.center))
    })
  }
  return { nodes: graphNodes, edges: graphEdges, center: layout.center }
}
