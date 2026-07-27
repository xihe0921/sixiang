import type { Edge, Node, ReactFlowInstance, Viewport } from '@xyflow/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from '../design/motion'
import { graphTokens } from '../design/graphTokens'
import { buildGraphFocusStateFromEdges } from '../graph/focus/buildFocusState'
import type { GraphEdgeData, GraphNodeData, GraphPoint } from '../graph/graphTypes'
import { GraphCanvas } from './graph/GraphCanvas'

export function KnowledgeGraph({ nodes, edges, onNodeClick, onCanvasClick, selectedId, newNodeId, newEdgeId, locatePulse = false, label, center = { x: 420, y: 320 } }: {
  nodes: Node<GraphNodeData>[]
  edges: Edge<GraphEdgeData>[]
  onNodeClick?: (id: string, kind: 'domain' | 'knowledge', domainId?: string) => void
  onCanvasClick?: () => void
  selectedId?: string | null
  newNodeId?: string | null
  newEdgeId?: string | null
  locatePulse?: boolean
  label: string
  center?: GraphPoint
}) {
  const [instance, setInstance] = useState<ReactFlowInstance<Node<GraphNodeData>, Edge<GraphEdgeData>> | null>(null)
  const previousViewport = useRef<Viewport | null>(null)
  const previousLayoutSignature = useRef('')
  const layoutSignature = useMemo(() => nodes
    .filter((node) => node.data.kind !== 'external')
    .map((node) => `${node.id}:${Math.round(node.position.x)}:${Math.round(node.position.y)}`)
    .join('|'), [nodes])
  const focusState = useMemo(() => selectedId
    ? buildGraphFocusStateFromEdges(selectedId, nodes.map((node) => node.id), edges)
    : new Map(), [edges, nodes, selectedId])
  const firstDegreeCount = useMemo(() => Array.from(focusState.values()).filter((level) => level === 'first').length, [focusState])
  const styledNodes = useMemo(() => nodes.map((node) => {
    const level = !selectedId || node.data.kind === 'domain'
      ? ''
      : focusState.get(node.id) ?? 'unrelated'
    return { ...node, selected: node.id === selectedId, className: [node.className, level ? `focus-${level}` : '', node.id === newNodeId ? 'node-entering' : '', node.id === selectedId && locatePulse ? 'node-located' : ''].filter(Boolean).join(' ') }
  }), [nodes, selectedId, focusState, newNodeId, locatePulse])
  const styledEdges = useMemo(() => edges.map((edge) => {
    const focusClass = selectedId
      ? edge.data?.kind === 'relation'
        ? 'edge-focused'
        : 'edge-membership-muted'
      : ''
    return { ...edge, className: [edge.className, focusClass, edge.id === newEdgeId ? 'edge-entering' : ''].filter(Boolean).join(' ') }
  }), [edges, selectedId, newEdgeId])
  useEffect(() => {
    if (!instance) return
    if (!selectedId) {
      if (previousViewport.current) void instance.setViewport(previousViewport.current, { duration: prefersReducedMotion() ? 0 : 220 })
      previousViewport.current = null
      return
    }
    if (!previousViewport.current) previousViewport.current = instance.getViewport()
    const node = instance.getNode(selectedId)
    const dense = nodes.length > 18
    if (node) void instance.setCenter(
      node.position.x + Number(node.measured?.width ?? node.width ?? 120) / 2 + (dense ? 350 : 260),
      node.position.y + Number(node.measured?.height ?? node.height ?? 44) / 2,
      {
        zoom: dense
          ? Math.max(0.42, Math.min(instance.getZoom(), 0.46))
          : Math.max(0.72, Math.min(instance.getZoom(), 0.88)),
        duration: prefersReducedMotion() ? 0 : graphTokens.motion.viewport,
      },
    )
  }, [instance, nodes.length, selectedId])
  useEffect(() => {
    if (!instance || selectedId) return
    const changed = previousLayoutSignature.current && previousLayoutSignature.current !== layoutSignature
    previousLayoutSignature.current = layoutSignature
    if (!changed) return
    const frame = window.requestAnimationFrame(() => {
      const mobile = window.innerWidth <= 560
      void instance.fitView({
        padding: mobile ? 0.42 : window.innerWidth <= 1024 ? 0.28 : 0.2,
        minZoom: mobile ? 0.34 : 0.48,
        maxZoom: mobile ? 0.82 : 1,
        duration: prefersReducedMotion() ? 0 : graphTokens.motion.viewport,
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [instance, layoutSignature, selectedId])
  useEffect(() => {
    if (!selectedId || !onCanvasClick) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCanvasClick()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onCanvasClick, selectedId])
  const selectNode = useCallback((_: React.MouseEvent, node: Node<GraphNodeData>) => {
    if (node.type === 'domain' && !node.data.interactive) return
    onNodeClick?.(node.id, node.type === 'domain' ? 'domain' : 'knowledge', node.data.domainId)
  }, [onNodeClick])
  if (!nodes.length) return <div className="graph-empty">知识图会在你添加内容后出现。</div>
  return (
    <div className={`graph-canvas ${selectedId ? 'is-focused' : ''}`} aria-label={label} data-node-count={nodes.length}>
      <p className="sr-only" aria-live="polite">{selectedId ? `${String(nodes.find((node) => node.id === selectedId)?.data.label ?? '')}，${firstDegreeCount} 条直接关联` : ''}</p>
      <GraphCanvas nodes={styledNodes} edges={styledEdges} center={center} onInit={setInstance} onPaneClick={onCanvasClick} onNodeClick={selectNode} />
      {nodes.length === 1 && nodes[0].data.kind === 'domain' && <p className="graph-zero-state">这个领域还没有知识点</p>}
      <aside className="graph-legend" aria-label="知识图谱图例">
        <div className="graph-legend-relations">
          <span><i className="graph-legend-line relation-related" />相关</span>
          <span><i className="graph-legend-line relation-prerequisite" />前置</span>
          <span><i className="graph-legend-line relation-contrast" />对比</span>
          <span><i className="graph-legend-line relation-causal" />因果</span>
          <span><i className="graph-legend-line relation-application" />应用</span>
        </div>
        <p><i className="graph-legend-node" />灰色节点表示其他领域的知识，因关联而显示</p>
      </aside>
    </div>
  )
}
