import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { KnowledgeGraph } from '../../src/components/KnowledgeGraph'
import { buildDomainGraph } from '../../src/graph/graphData'
import type { Domain, KnowledgeItem, KnowledgeLink } from '../../src/types'

const date = '2026-07-27T00:00:00.000Z'
const domain: Domain = { id: 'd1', name: '行为经济学', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: date, updatedAt: date }
const item = (id: string, title: string, order: number): KnowledgeItem => ({
  id, domainId: 'd1', title, explanation: '', understanding: '', example: '', source: '', order, createdAt: date, updatedAt: date,
})
const items = [item('k1', '损失厌恶', 0), item('k2', '沉没成本', 1), item('k3', '锚定效应', 2)]
const links: KnowledgeLink[] = [{ id: 'l1', sourceId: 'k1', targetId: 'k2', type: '相关', note: '', createdAt: date }]

afterEach(cleanup)

describe('知识星群画布', () => {
  it('零个知识点时保留领域中心并显示空状态说明', () => {
    const graph = buildDomainGraph(domain, [], [])
    render(<KnowledgeGraph {...graph} label="行为经济学知识图" />)
    expect(screen.getByLabelText('行为经济学领域，0个知识点')).toBeInTheDocument()
    expect(screen.getByText('这个领域还没有知识点')).toBeInTheDocument()
  })

  it('提供低存在感且可访问的四个中文控制器', () => {
    const graph = buildDomainGraph(domain, items, links)
    render(<KnowledgeGraph {...graph} label="行为经济学知识图" />)
    expect(screen.getByRole('button', { name: '放大图谱' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '缩小图谱' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '适应画布' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '回到领域中心' })).toBeInTheDocument()
  })

  it('用与实际关系线一致的图例解释五种关系和跨领域节点', () => {
    const graph = buildDomainGraph(domain, items, links)
    render(<KnowledgeGraph {...graph} label="行为经济学知识图" />)
    const legend = screen.getByLabelText('知识图谱图例')
    expect(legend).toHaveTextContent('相关')
    expect(legend).toHaveTextContent('前置')
    expect(legend).toHaveTextContent('对比')
    expect(legend).toHaveTextContent('因果')
    expect(legend).toHaveTextContent('应用')
    expect(legend).toHaveTextContent('灰色节点表示其他领域的知识，因关联而显示')
    expect(legend.querySelector('.relation-prerequisite')).toBeInTheDocument()
    expect(legend.querySelector('.relation-application')).toBeInTheDocument()
  })

  it('点击知识节点进入聚焦且无关节点弱化', () => {
    const onNodeClick = vi.fn()
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k1' })
    render(<KnowledgeGraph {...graph} label="行为经济学知识图" selectedId="k1" onNodeClick={onNodeClick} />)
    fireEvent.click(screen.getByRole('button', { name: /损失厌恶/ }))
    expect(onNodeClick).toHaveBeenCalledWith('k1', 'knowledge', 'd1')
    expect(document.querySelector('.react-flow__node.focus-selected')).toBeInTheDocument()
    expect(document.querySelector('.react-flow__node.focus-unrelated')).toBeInTheDocument()
  })

  it('点击画布空白或按 Escape 退出聚焦', async () => {
    const user = userEvent.setup()
    const onCanvasClick = vi.fn()
    const graph = buildDomainGraph(domain, items, links, { selectedId: 'k1' })
    const { container } = render(<KnowledgeGraph {...graph} label="行为经济学知识图" selectedId="k1" onCanvasClick={onCanvasClick} />)
    fireEvent.click(container.querySelector('.react-flow__pane')!)
    expect(onCanvasClick).toHaveBeenCalledTimes(1)
    await user.keyboard('{Escape}')
    expect(onCanvasClick).toHaveBeenCalledTimes(2)
  })
})
