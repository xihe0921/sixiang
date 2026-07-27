import { ReactFlowProvider, type Node, type NodeProps } from '@xyflow/react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { DomainNode } from '../../src/components/graph/DomainNode'
import { ExternalKnowledgeNode } from '../../src/components/graph/ExternalKnowledgeNode'
import { KnowledgeNode } from '../../src/components/graph/KnowledgeNode'
import type { GraphNodeData } from '../../src/graph/graphTypes'

function props(data: GraphNodeData, selected = false) {
  return {
    id: 'node',
    data,
    selected,
    type: data.kind,
    dragging: false,
    draggable: false,
    selectable: true,
    deletable: false,
    isConnectable: false,
    zIndex: 1,
    positionAbsoluteX: 0,
    positionAbsoluteY: 0,
  } as unknown as NodeProps<Node<GraphNodeData>>
}

const baseData: GraphNodeData = {
  kind: 'knowledge',
  label: '损失厌恶',
  color: '#B85C48',
  domainId: 'd1',
  domainName: '行为经济学',
  relationCount: 2,
  supplementCount: 1,
  updatedAt: '2026-07-27T00:00:00.000Z',
}

afterEach(cleanup)

function renderNode(node: React.ReactNode) {
  return render(<ReactFlowProvider>{node}</ReactFlowProvider>)
}

describe('知识图谱节点', () => {
  it('领域节点分开显示名称与有语义的知识点数量', () => {
    renderNode(<DomainNode {...props({ ...baseData, kind: 'domain', label: '行为经济学', icon: '◇', knowledgeCount: 2, interactive: false })} />)
    expect(screen.getByText('行为经济学')).toBeInTheDocument()
    expect(screen.getByText('2 个知识点')).toBeInTheDocument()
    expect(screen.queryByText('行为经济学 2')).not.toBeInTheDocument()
  })

  it('知识节点默认只显示名称而不拼接裸关系数', () => {
    renderNode(<KnowledgeNode {...props(baseData)} />)
    const button = screen.getByRole('button', { name: /损失厌恶/ })
    expect(button).toHaveTextContent('损失厌恶')
    expect(button).not.toHaveTextContent('损失厌恶 2')
  })

  it('Hover 后显示真实领域与有语义的统计信息', async () => {
    const user = userEvent.setup()
    renderNode(<KnowledgeNode {...props(baseData)} />)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    await user.hover(screen.getByRole('button', { name: /损失厌恶/ }))
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('行为经济学')
    expect(tooltip).toHaveTextContent('2 条关联')
    expect(tooltip).toHaveTextContent('1 条补充')
    expect(tooltip).toHaveTextContent('2026/7/27')
  })

  it('跨领域节点显示真实所属领域且 Hover 后恢复完整信息', async () => {
    const user = userEvent.setup()
    renderNode(<ExternalKnowledgeNode {...props({ ...baseData, kind: 'external', label: '上下文窗口', domainId: 'd2', domainName: '社会学' })} />)
    expect(screen.getByText('社会学')).toBeInTheDocument()
    await user.hover(screen.getByRole('button', { name: /上下文窗口/ }))
    expect(screen.getByRole('tooltip')).toHaveTextContent('社会学')
  })
})
