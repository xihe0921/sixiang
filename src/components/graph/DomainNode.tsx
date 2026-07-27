import type { Node, NodeProps } from '@xyflow/react'
import { memo } from 'react'
import type { GraphNodeData } from '../../graph/graphTypes'
import { GraphHandles } from './GraphHandles'

export const DomainNode = memo(function DomainNode({ data, selected }: NodeProps<Node<GraphNodeData>>) {
  const content = (
    <>
      <GraphHandles />
      <span className="domain-node-mark" aria-hidden="true">{data.icon}</span>
      <strong>{data.label}</strong>
      <small>{data.knowledgeCount ?? 0} 个知识点</small>
    </>
  )
  const common = {
    className: `graph-domain ${data.interactive ? '' : 'is-static'} ${selected ? 'selected' : ''}`,
    style: { '--node-color': data.color } as React.CSSProperties,
    'aria-label': `${data.label}领域，${data.knowledgeCount ?? 0}个知识点`,
  }
  return data.interactive ? <button {...common}>{content}</button> : <div {...common}>{content}</div>
})
