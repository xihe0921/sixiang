import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { memo } from 'react'

const Handles = () => <><Handle type="target" position={Position.Left} /><Handle type="source" position={Position.Right} /></>
const DomainNode = memo(({ data }: NodeProps) => <div className="graph-domain" style={{ '--node-color': String(data.color) } as React.CSSProperties}><Handles /><span>{String(data.icon)}</span><strong>{String(data.label)}</strong><small>{String(data.count)} 个知识点</small></div>)
const KnowledgeNode = memo(({ data }: NodeProps) => <div className="graph-knowledge" style={{ '--node-color': String(data.color) } as React.CSSProperties}><Handles />{String(data.label)}</div>)

export function KnowledgeGraph({ nodes, edges, onNodeClick, label }: { nodes: Node[]; edges: Edge[]; onNodeClick?: (id: string) => void; label: string }) {
  if (!nodes.length) return <div className="graph-empty">知识图会在你添加内容后出现。</div>
  return (
    <div className="graph-canvas" aria-label={label}>
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={{ domain: DomainNode, knowledge: KnowledgeNode }} fitView minZoom={0.45} maxZoom={1.8} onNodeClick={(_, node) => onNodeClick?.(node.id)} proOptions={{ hideAttribution: true }}>
        <Background gap={34} size={1} color="#d8d4ca" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
