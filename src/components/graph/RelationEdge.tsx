import { BaseEdge, type Edge, type EdgeProps } from '@xyflow/react'
import { memo } from 'react'
import type { GraphEdgeData } from '../../graph/graphTypes'

export const RelationEdge = memo(function RelationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  markerEnd,
  style,
  data,
}: EdgeProps<Edge<GraphEdgeData>>) {
  const deltaX = targetX - sourceX
  const deltaY = targetY - sourceY
  const length = Math.max(Math.hypot(deltaX, deltaY), 1)
  const offset = Number(data?.routeOffset ?? 28)
  const midX = (sourceX + targetX) / 2 - deltaY / length * offset
  const midY = (sourceY + targetY) / 2 + deltaX / length * offset
  const path = `M ${sourceX},${sourceY} Q ${midX},${midY} ${targetX},${targetY}`
  const label = String(data?.relationLabel ?? '')
  const labelWidth = Math.max(34, label.length * 13 + 14)
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      {label && <g className="graph-edge-label" transform={`translate(${midX}, ${midY})`}>
        <rect x={-labelWidth / 2} y={-10} width={labelWidth} height={20} rx={7} />
        <text textAnchor="middle" dominantBaseline="central">{label}</text>
      </g>}
    </>
  )
})
