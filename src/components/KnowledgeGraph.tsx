import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps, type ReactFlowInstance, type Viewport } from '@xyflow/react'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from '../design/motion'
import { buildFocusState } from '../motion/motionState'

const Handles = () => <><Handle type="target" position={Position.Left} /><Handle type="source" position={Position.Right} /></>

const DomainNode = memo(({ data, selected }: NodeProps) => {
  const content = <><Handles /><span className="domain-node-mark">{String(data.icon)}</span><strong>{String(data.label)}</strong><small>{String(data.count)} 个知识点</small></>
  const props = { className: `graph-domain ${data.interactive ? '' : 'is-static'} ${selected ? 'selected' : ''}`, style: { '--node-color': String(data.color) } as React.CSSProperties, 'aria-label': `${String(data.label)}领域，${String(data.count)}个知识点` }
  return data.interactive ? <button {...props}>{content}</button> : <div {...props}>{content}</div>
})

const KnowledgeNode = memo(({ data, selected }: NodeProps) => {
  const relationCount = Number(data.relationCount ?? 0)
  return (
    <button className={`graph-knowledge ${data.external ? 'external' : ''} ${selected ? 'selected' : ''}`} style={{ '--node-color': String(data.color), '--node-scale': String(Math.min(1.5, 1 + relationCount * .08)) } as React.CSSProperties} aria-label={`${String(data.label)}，属于${String(data.domainName)}，${relationCount}条关联`}>
      <Handles /><i /><span>{String(data.label)}</span>{relationCount > 1 && <small>{relationCount}</small>}{Boolean(data.external) && <em>{String(data.domainName)}</em>}
    </button>
  )
})

export function KnowledgeGraph({ nodes, edges, onNodeClick, onCanvasClick, selectedId, newNodeId, newEdgeId, locatePulse = false, label }: {
  nodes: Node[]
  edges: Edge[]
  onNodeClick?: (id: string, kind: 'domain' | 'knowledge', domainId?: string) => void
  onCanvasClick?: () => void
  selectedId?: string | null
  newNodeId?: string | null
  newEdgeId?: string | null
  locatePulse?: boolean
  label: string
}) {
  const [instance, setInstance] = useState<ReactFlowInstance | null>(null)
  const previousViewport = useRef<Viewport | null>(null)
  const focus = useMemo(() => selectedId ? buildFocusState(selectedId, nodes.map((node) => node.id), edges) : null, [edges, nodes, selectedId])
  const styledNodes = useMemo(() => nodes.map((node) => {
    const level = focus?.get(node.id)
    return { ...node, selected: node.id === selectedId, className: [node.className, level ? `focus-${level}` : '', node.id === newNodeId ? 'node-entering' : '', node.id === selectedId && locatePulse ? 'node-located' : ''].filter(Boolean).join(' ') }
  }), [nodes, selectedId, focus, newNodeId, locatePulse])
  const styledEdges = useMemo(() => edges.map((edge) => {
    const connected = selectedId && (edge.source === selectedId || edge.target === selectedId)
    return { ...edge, className: [edge.className, selectedId ? (connected ? 'edge-focused' : 'edge-dimmed') : '', edge.id === newEdgeId ? 'edge-entering' : ''].filter(Boolean).join(' ') }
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
    if (node) void instance.setCenter(node.position.x + (node.measured?.width ?? 120) / 2 + 220, node.position.y + (node.measured?.height ?? 40) / 2, { zoom: Math.max(instance.getZoom(), .85), duration: prefersReducedMotion() ? 0 : 280 })
  }, [instance, selectedId])
  const selectNode = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'domain' && !node.data.interactive) return
    onNodeClick?.(node.id, node.type === 'domain' ? 'domain' : 'knowledge', String(node.data.domainId ?? ''))
  }, [onNodeClick])
  if (!nodes.length) return <div className="graph-empty">知识图会在你添加内容后出现。</div>
  return (
    <div className={`graph-canvas ${selectedId ? 'is-focused' : ''}`} aria-label={label} style={{ '--graph-height': `${Math.min(680, Math.max(420, 400 + nodes.length * 18))}px` } as React.CSSProperties}>
      <p className="sr-only" aria-live="polite">{selectedId ? `${String(nodes.find((node) => node.id === selectedId)?.data.label ?? '')}，${[...focus?.values() ?? []].filter((level) => level === 'first').length} 条直接关联` : ''}</p>
      <ReactFlow nodes={styledNodes} edges={styledEdges} nodeTypes={{ domain: DomainNode, knowledge: KnowledgeNode }} fitView fitViewOptions={{ padding: typeof window !== 'undefined' && window.innerWidth <= 560 ? .42 : .26 }} minZoom={0.25} maxZoom={1.6} onInit={setInstance} onPaneClick={onCanvasClick} onNodeClick={selectNode} proOptions={{ hideAttribution: true }}>
        <Background gap={42} size={1} color="#d6d2c8" />
        <Controls showInteractive={false} />
      </ReactFlow>
      <div className="graph-legend" aria-label="图谱图例"><span><i className="solid" />相关</span><span><i className="dashed" />应用</span><span><i className="dotted" />前提 / 因果</span><span><b>◌</b>他域关联</span></div>
    </div>
  )
}
