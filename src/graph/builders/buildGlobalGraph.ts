import { MarkerType, type Edge, type Node } from '@xyflow/react'
import type { Domain, KnowledgeItem, KnowledgeLink } from '../../types'
import type { GraphEdgeData, GraphNodeData, GraphPoint } from '../graphTypes'
import type { GraphOptions } from './buildDomainGraph'
import { getFirstDegreeRelations } from '../focus/getFirstDegreeRelations'
import { getHandlePair } from '../layout/handleDirection'
import { layoutGlobalConstellation } from '../layout/globalConstellationLayout'
import { stableRange } from '../layout/stableHash'

const DOMAIN_SIZE = 116

function pointAt(center: GraphPoint, angle: number, radiusX: number, radiusY: number, width: number, height: number) {
  return {
    x: center.x + Math.cos(angle) * radiusX - width / 2,
    y: center.y + Math.sin(angle) * radiusY - height / 2,
  }
}

function nodeCenter(node: Node<GraphNodeData>) {
  return {
    x: node.position.x + Number(node.width ?? 130) / 2,
    y: node.position.y + Number(node.height ?? 44) / 2,
  }
}

function relationClass(type: KnowledgeLink['type']) {
  return `relation-${type === '前置' ? 'prerequisite' : type === '应用' ? 'application' : type === '对比' ? 'contrast' : type === '因果' ? 'causal' : 'related'}`
}

export function buildGlobalGraph(domains: Domain[], items: KnowledgeItem[], links: KnowledgeLink[], options: GraphOptions = {}) {
  const centers = layoutGlobalConstellation(domains)
  const relationNeighbors = new Map<string, Set<string>>()
  links.forEach((link) => {
    if (link.sourceId === link.targetId) return
    if (!relationNeighbors.has(link.sourceId)) relationNeighbors.set(link.sourceId, new Set())
    if (!relationNeighbors.has(link.targetId)) relationNeighbors.set(link.targetId, new Set())
    relationNeighbors.get(link.sourceId)?.add(link.targetId)
    relationNeighbors.get(link.targetId)?.add(link.sourceId)
  })
  const nodes: Node<GraphNodeData>[] = []
  domains.forEach((domain) => {
    const center = centers.get(domain.id) ?? { x: 540, y: 360 }
    const domainItems = items.filter((item) => item.domainId === domain.id)
    nodes.push({
      id: `domain:${domain.id}`,
      type: 'domain',
      position: { x: center.x - DOMAIN_SIZE / 2, y: center.y - DOMAIN_SIZE / 2 },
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
        knowledgeCount: domainItems.length,
        count: domainItems.length,
        interactive: true,
      },
    })
    domainItems.forEach((item, index) => {
      const width = Math.max(116, Math.min(190, 70 + Array.from(item.title).length * 14))
      const angle = (-90 + index / Math.max(domainItems.length, 1) * 360 + stableRange(item.id, -5, 5, 'global-item')) * Math.PI / 180
      nodes.push({
        id: item.id,
        type: 'knowledge',
        position: pointAt(center, angle, 145, 112, width, 44),
        width,
        height: 44,
        data: {
          kind: 'knowledge',
          label: item.title,
          color: domain.color,
          domainId: domain.id,
          domainName: domain.name,
          relationCount: relationNeighbors.get(item.id)?.size ?? 0,
          supplementCount: 0,
          updatedAt: item.updatedAt,
        },
      })
    })
  })
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const edges: Edge<GraphEdgeData>[] = items.flatMap((item) => {
    const domainNode = byId.get(`domain:${item.domainId}`)
    const knowledgeNode = byId.get(item.id)
    if (!domainNode || !knowledgeNode) return []
    const handles = getHandlePair(nodeCenter(domainNode), nodeCenter(knowledgeNode))
    return [{
      id: `membership:${item.domainId}:${item.id}`,
      source: domainNode.id,
      target: knowledgeNode.id,
      sourceHandle: handles.sourceHandle,
      targetHandle: handles.targetHandle,
      type: 'membership',
      className: 'membership-edge',
      data: { kind: 'membership' as const },
    }]
  })
  if (options.selectedId) {
    getFirstDegreeRelations(options.selectedId, links).forEach((link) => {
      const source = byId.get(link.sourceId)
      const target = byId.get(link.targetId)
      if (!source || !target) return
      const handles = getHandlePair(nodeCenter(source), nodeCenter(target))
      edges.push({
        id: `relation:${link.id}`,
        source: link.sourceId,
        target: link.targetId,
        sourceHandle: handles.sourceHandle,
        targetHandle: handles.targetHandle,
        type: 'relation',
        markerEnd: link.type === '前置' || link.type === '因果'
          ? { type: MarkerType.ArrowClosed, width: 12, height: 12, color: '#727970' }
          : undefined,
        className: relationClass(link.type),
        data: { kind: 'relation', relationType: link.type, relationLabel: link.type, routeOffset: stableRange(link.id, -36, 36, 'global-route') },
      })
    })
  }
  return { nodes, edges, center: { x: 540, y: 360 } }
}
