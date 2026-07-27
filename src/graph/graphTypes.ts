import type { Position } from '@xyflow/react'
import type { RelationType } from '../types'

export type GraphPoint = { x: number; y: number }

export type LayoutNodeInput = {
  id: string
  label: string
  width: number
  height: number
  degree: number
  updatedAt: string
}

export type PositionedLayoutNode = LayoutNodeInput & {
  position: GraphPoint
  angle: number
  radius: number
  ring: number
}

export type DomainLayoutInput = {
  nodes: LayoutNodeInput[]
  externalNodes: LayoutNodeInput[]
  center?: GraphPoint
  viewportWidth?: number
}

export type DomainLayoutResult = {
  center: GraphPoint
  nodes: PositionedLayoutNode[]
  externalNodes: PositionedLayoutNode[]
}

export type HandleId =
  | 'source-top'
  | 'source-right'
  | 'source-bottom'
  | 'source-left'
  | 'target-top'
  | 'target-right'
  | 'target-bottom'
  | 'target-left'

export type HandlePair = {
  sourceHandle: HandleId
  targetHandle: HandleId
}

export type GraphNodeKind = 'domain' | 'knowledge' | 'external'

export type GraphNodeData = {
  kind: GraphNodeKind
  label: string
  color: string
  domainId: string
  domainName: string
  relationCount: number
  supplementCount: number
  updatedAt: string
  interactive?: boolean
  icon?: string
  knowledgeCount?: number
} & Record<string, unknown>

export type GraphEdgeData = {
  kind: 'membership' | 'relation'
  relationType?: RelationType
  relationLabel?: string
  routeOffset?: number
} & Record<string, unknown>

export type GraphHandlePosition = {
  id: HandleId
  position: Position
  type: 'source' | 'target'
}
