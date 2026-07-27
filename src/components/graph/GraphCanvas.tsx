import {
  Background,
  BackgroundVariant,
  ReactFlow,
  type Edge,
  type EdgeMouseHandler,
  type Node,
  type NodeMouseHandler,
  type ReactFlowInstance,
} from '@xyflow/react'
import { memo } from 'react'
import type { GraphEdgeData, GraphNodeData, GraphPoint } from '../../graph/graphTypes'
import { DomainNode } from './DomainNode'
import { ExternalKnowledgeNode } from './ExternalKnowledgeNode'
import { GraphControls } from './GraphControls'
import { KnowledgeNode } from './KnowledgeNode'
import { MembershipEdge } from './MembershipEdge'
import { RelationEdge } from './RelationEdge'

const nodeTypes = {
  domain: DomainNode,
  knowledge: KnowledgeNode,
  externalKnowledge: ExternalKnowledgeNode,
}

const edgeTypes = {
  membership: MembershipEdge,
  relation: RelationEdge,
}

type GraphCanvasProps = {
  nodes: Node<GraphNodeData>[]
  edges: Edge<GraphEdgeData>[]
  center: GraphPoint
  onInit: (instance: ReactFlowInstance<Node<GraphNodeData>, Edge<GraphEdgeData>>) => void
  onPaneClick?: () => void
  onNodeClick: NodeMouseHandler<Node<GraphNodeData>>
  onEdgeMouseEnter?: EdgeMouseHandler<Edge<GraphEdgeData>>
}

export const GraphCanvas = memo(function GraphCanvas({
  nodes,
  edges,
  center,
  onInit,
  onPaneClick,
  onNodeClick,
}: GraphCanvasProps) {
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView
      fitViewOptions={{ padding: typeof window !== 'undefined' && window.innerWidth <= 560 ? 0.42 : 0.2, minZoom: typeof window !== 'undefined' && window.innerWidth <= 560 ? 0.34 : 0.52, maxZoom: typeof window !== 'undefined' && window.innerWidth <= 560 ? 0.82 : 1.08 }}
      minZoom={0.34}
      maxZoom={1.6}
      nodesDraggable={false}
      nodesConnectable={false}
      onInit={onInit}
      onPaneClick={onPaneClick}
      onNodeClick={onNodeClick}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={44} size={0.8} color="rgba(91, 97, 89, .16)" />
      <GraphControls center={center} />
    </ReactFlow>
  )
})
