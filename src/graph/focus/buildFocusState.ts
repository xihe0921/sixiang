import type { KnowledgeLink } from '../../types'
import { getFirstDegreeIds } from './getFirstDegreeRelations'

export type GraphFocusLevel = 'selected' | 'first' | 'unrelated'

export function buildGraphFocusState(selectedId: string, nodeIds: string[], links: KnowledgeLink[]) {
  const firstDegree = getFirstDegreeIds(selectedId, links)
  return new Map(nodeIds.map((id): [string, GraphFocusLevel] => [
    id,
    id === selectedId ? 'selected' : firstDegree.has(id) ? 'first' : 'unrelated',
  ]))
}

type FocusEdge = {
  source: string
  target: string
  data?: { kind?: string }
}

export function buildGraphFocusStateFromEdges(selectedId: string, nodeIds: string[], edges: FocusEdge[]) {
  const firstDegree = new Set<string>()
  edges.forEach((edge) => {
    if (edge.data?.kind !== 'relation' || edge.source === edge.target) return
    if (edge.source === selectedId) firstDegree.add(edge.target)
    if (edge.target === selectedId) firstDegree.add(edge.source)
  })
  return new Map(nodeIds.map((id): [string, GraphFocusLevel] => [
    id,
    id === selectedId ? 'selected' : firstDegree.has(id) ? 'first' : 'unrelated',
  ]))
}
