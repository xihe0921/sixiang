import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { memo, useMemo } from 'react'

const Handles = () => <><Handle type="target" position={Position.Left} /><Handle type="source" position={Position.Right} /></>

const DomainNode = memo(({ data, selected }: NodeProps) => (
  <button className={`graph-domain ${selected ? 'selected' : ''}`} style={{ '--node-color': String(data.color) } as React.CSSProperties} aria-label={`${String(data.label)}领域，${String(data.count)}个知识点`}>
    <Handles /><span className="domain-node-mark">{String(data.icon)}</span><strong>{String(data.label)}</strong><small>{String(data.count)} 个知识点</small>
  </button>
))

const KnowledgeNode = memo(({ data, selected }: NodeProps) => {
  const relationCount = Number(data.relationCount ?? 0)
  return (
    <button className={`graph-knowledge ${data.external ? 'external' : ''} ${selected ? 'selected' : ''}`} style={{ '--node-color': String(data.color), '--node-scale': String(Math.min(1.5, 1 + relationCount * .08)) } as React.CSSProperties} aria-label={`${String(data.label)}，属于${String(data.domainName)}，${relationCount}条关联`}>
      <Handles /><i /><span>{String(data.label)}</span>{relationCount > 1 && <small>{relationCount}</small>}{Boolean(data.external) && <em>{String(data.domainName)}</em>}
    </button>
  )
})

export function KnowledgeGraph({ nodes, edges, onNodeClick, onCanvasClick, selectedId, label }: {
  nodes: Node[]
  edges: Edge[]
  onNodeClick?: (id: string, kind: 'domain' | 'knowledge', domainId?: string) => void
  onCanvasClick?: () => void
  selectedId?: string | null
  label: string
}) {
  const connected = useMemo(() => {
    if (!selectedId) return new Set<string>()
    const result = new Set([selectedId])
    edges.forEach((edge) => {
      if (edge.source === selectedId) result.add(edge.target)
      if (edge.target === selectedId) result.add(edge.source)
    })
    return result
  }, [edges, selectedId])
  const styledNodes = useMemo(() => nodes.map((node) => ({ ...node, selected: node.id === selectedId, className: selectedId && !connected.has(node.id) && !node.id.startsWith('domain:') ? 'graph-dimmed' : node.className })), [nodes, selectedId, connected])
  const styledEdges = useMemo(() => edges.map((edge) => ({ ...edge, className: `${edge.className ?? ''} ${selectedId && edge.source !== selectedId && edge.target !== selectedId ? 'edge-dimmed' : ''}`.trim() })), [edges, selectedId])
  if (!nodes.length) return <div className="graph-empty">知识图会在你添加内容后出现。</div>
  return (
    <div className="graph-canvas" aria-label={label}>
      <ReactFlow nodes={styledNodes} edges={styledEdges} nodeTypes={{ domain: DomainNode, knowledge: KnowledgeNode }} fitView fitViewOptions={{ padding: .22 }} minZoom={0.35} maxZoom={1.6} onPaneClick={onCanvasClick} onNodeClick={(_, node) => onNodeClick?.(node.id, node.type === 'domain' ? 'domain' : 'knowledge', String(node.data.domainId ?? ''))} proOptions={{ hideAttribution: true }}>
        <Background gap={42} size={1} color="#d6d2c8" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
