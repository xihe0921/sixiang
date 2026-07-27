import type { Node, NodeProps } from '@xyflow/react'
import { memo, useState } from 'react'
import type { GraphNodeData } from '../../graph/graphTypes'
import { GraphHandles } from './GraphHandles'
import { GraphTooltip } from './GraphTooltip'

export const KnowledgeNode = memo(function KnowledgeNode({ data, selected }: NodeProps<Node<GraphNodeData>>) {
  const [showTooltip, setShowTooltip] = useState(false)
  return (
    <button
      className={`graph-knowledge ${selected ? 'selected' : ''}`}
      style={{ '--node-color': data.color } as React.CSSProperties}
      aria-label={`${data.label}，属于${data.domainName}，${data.relationCount}条关联，${data.supplementCount}条补充`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
    >
      <GraphHandles />
      <i aria-hidden="true" />
      <span className="graph-node-label">{data.label}</span>
      {showTooltip && <GraphTooltip data={data} />}
    </button>
  )
})
