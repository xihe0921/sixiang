import { memo } from 'react'
import type { GraphNodeData } from '../../graph/graphTypes'

export const GraphTooltip = memo(function GraphTooltip({ data }: { data: GraphNodeData }) {
  const updated = data.updatedAt ? new Date(data.updatedAt).toLocaleDateString('zh-CN') : '暂无记录'
  return (
    <span className="graph-tooltip" role="tooltip">
      <strong>{data.domainName}</strong>
      <span>{data.relationCount} 条关联</span>
      <span>{data.supplementCount} 条补充</span>
      <span>更新于 {updated}</span>
    </span>
  )
})
