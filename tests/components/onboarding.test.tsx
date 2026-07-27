import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { OnboardingPage } from '../../src/pages/OnboardingPage'

describe('首次使用引导', () => {
  it('收集资料后展示两种开始方式', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)
    expect(screen.getByRole('heading', { name: /让理解留下来/ })).toBeInTheDocument()
    expect(screen.getByText(/不是收藏别人的文章/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('怎么称呼你？'), '小林')
    await user.click(screen.getByRole('button', { name: /继续/ }))
    expect(screen.getByRole('button', { name: /载入可编辑示例/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /从空白开始/ })).toBeInTheDocument()
    expect(screen.getByText('推荐')).toBeInTheDocument()
  })
})
