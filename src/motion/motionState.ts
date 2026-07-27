export type FocusLevel = 'selected' | 'first' | 'second' | 'unrelated'
type GraphEdge = { source: string; target: string }
type SessionStore = Pick<Storage, 'getItem' | 'setItem'>

export function buildFocusState(selectedId: string, nodeIds: string[], edges: GraphEdge[]) {
  const neighbors = new Map<string, Set<string>>()
  for (const edge of edges) {
    if (!neighbors.has(edge.source)) neighbors.set(edge.source, new Set())
    if (!neighbors.has(edge.target)) neighbors.set(edge.target, new Set())
    neighbors.get(edge.source)?.add(edge.target)
    neighbors.get(edge.target)?.add(edge.source)
  }
  const first = neighbors.get(selectedId) ?? new Set<string>()
  const second = new Set<string>()
  for (const id of first) {
    for (const candidate of neighbors.get(id) ?? []) {
      if (candidate !== selectedId && !first.has(candidate)) second.add(candidate)
    }
  }
  return new Map(nodeIds.map((id): [string, FocusLevel] => [
    id,
    id === selectedId ? 'selected' : first.has(id) ? 'first' : second.has(id) ? 'second' : 'unrelated',
  ]))
}

const ENTRANCE_KEY = 'sixiang-motion-entrance-played'

export function shouldPlaySessionEntrance(storage: SessionStore = sessionStorage) {
  if (storage.getItem(ENTRANCE_KEY) === 'true') return false
  storage.setItem(ENTRANCE_KEY, 'true')
  return true
}
