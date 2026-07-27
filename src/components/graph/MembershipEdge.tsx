import { BaseEdge, getBezierPath, type Edge, type EdgeProps } from '@xyflow/react'
import { memo } from 'react'
import type { GraphEdgeData } from '../../graph/graphTypes'

export const MembershipEdge = memo(function MembershipEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
}: EdgeProps<Edge<GraphEdgeData>>) {
  const [path] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    curvature: 0.16,
  })
  return <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
})
