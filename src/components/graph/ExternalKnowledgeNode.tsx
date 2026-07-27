import type { Node, NodeProps } from '@xyflow/react'
import { memo, useState } from 'react'
import type { GraphNodeData } from '../../graph/graphTypes'
import { GraphHandles } from './GraphHandles'
import { GraphTooltip } from './GraphTooltip'

export const ExternalKnowledgeNode = memo(function ExternalKnowledgeNode({ data, selected }: NodeProps<Node<GraphNodeData>>) {
  const [showTooltip, setShowTooltip] = useState(false)
  return (
    <button
      className={`graph-knowledge external ${selected ? 'selected' : ''}`}
      style={{ '--node-color': data.color } as React.CSSProperties}
      aria-label={`${data.label}，跨领域知识，属于${data.domainName}，${data.relationCount}条关联`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
    >
      <GraphHandles />
      <span className="graph-node-main"><i aria-hidden="true" /><span className="graph-node-label">{data.label}</span></span>
      <em>{data.domainName}</em>
      {showTooltip && <GraphTooltip data={data} />}
    </button>
  )
})
