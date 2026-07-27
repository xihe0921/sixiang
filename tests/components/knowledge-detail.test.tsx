import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { KnowledgeDetail } from '../../src/components/KnowledgeDetail'
import type { Domain, KnowledgeItem } from '../../src/types'

const date = '2026-07-27T00:00:00.000Z'
const domain: Domain = { id: 'd1', name: '经济学', description: '', color: '#B85C48', icon: '◇', order: 0, createdAt: date, updatedAt: date }
const item: KnowledgeItem = {
  id: 'k1', domainId: 'd1', title: '沉没成本', understanding: '未来只看增量', explanation: '无法收回的成本',
  example: '', source: '', order: 0, createdAt: date, updatedAt: date,
}

afterEach(cleanup)

describe('知识详情', () => {
  it('点击补一个例子会打开编辑并聚焦个人例子', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><KnowledgeDetail item={item} domains={[domain]} items={[item]} supplements={[]} links={[]} onClose={() => undefined} /></MemoryRouter>)
    await user.click(screen.getByRole('button', { name: '＋ 补一个例子' }))
    expect(screen.getByLabelText('个人例子')).toHaveFocus()
  })

  it('阅读态点击详情外部会关闭抽屉', async () => {
    const onClose = vi.fn()
    render(<MemoryRouter><KnowledgeDetail item={item} domains={[domain]} items={[item]} supplements={[]} links={[]} onClose={onClose} /></MemoryRouter>)
    fireEvent.click(document.querySelector('.sheet-overlay')!)
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })
})
