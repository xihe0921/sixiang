import { describe, expect, it } from 'vitest'
import { getDomainVisual } from '../../src/domain/domainVisual'

describe('领域视觉映射', () => {
  it('按领域名称或描述匹配最接近的预设图标', () => {
    expect(getDomainVisual({ name: '行为经济学', description: '' })).toEqual({ key: 'economics', src: '/domain-icons-clean/economics.png' })
    expect(getDomainVisual({ name: '决策研究', description: '关注社会心理与认知偏差' })).toEqual({ key: 'psychology', src: '/domain-icons-clean/psychology.png' })
    expect(getDomainVisual({ name: '计量经济', description: '实证数据分析' })).toEqual({ key: 'statistics', src: '/domain-icons-clean/statistics.png' })
    expect(getDomainVisual({ name: '价值投资', description: '研究金融市场' })).toEqual({ key: 'finance', src: '/domain-icons-clean/finance.png' })
    expect(getDomainVisual({ name: '实验室工作', description: '科学研究方法' })).toEqual({ key: 'science', src: '/domain-icons-clean/science.png' })
  })

  it('对未匹配的自定义领域使用综合图标兜底', () => {
    expect(getDomainVisual({ name: '摄影', description: '记录光影' })).toEqual({ key: 'general', src: '/domain-icons-clean/general.png' })
  })
})
