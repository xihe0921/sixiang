import { describe, expect, it } from 'vitest'
import { getGraphMotionPolicy, graphTokens } from '../../src/design/graphTokens'
import { motionTokens } from '../../src/design/motion'
import { buildFocusState, shouldPlaySessionEntrance } from '../../src/motion/motionState'

const edges = [
  { source: 'a', target: 'b' },
  { source: 'b', target: 'c' },
  { source: 'x', target: 'y' },
]

describe('认知生长动效状态', () => {
  it('为短反馈、面板、聚焦、关系和入场提供统一节奏', () => {
    expect(motionTokens.duration).toEqual({
      instant: 80,
      fast: 120,
      normal: 180,
      panel: 220,
      focus: 280,
      relation: 280,
      entrance: 700,
    })
  })

  it('把选中节点、一阶、二阶和无关节点分层', () => {
    const focus = buildFocusState('a', ['a', 'b', 'c', 'x'], edges)
    expect(focus.get('a')).toBe('selected')
    expect(focus.get('b')).toBe('first')
    expect(focus.get('c')).toBe('second')
    expect(focus.get('x')).toBe('unrelated')
  })

  it('同一会话只完整播放一次首页入场', () => {
    const storage = new Map<string, string>()
    const store = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => { storage.set(key, value) },
    }
    expect(shouldPlaySessionEntrance(store)).toBe(true)
    expect(shouldPlaySessionEntrance(store)).toBe(false)
  })

  it('知识星群使用克制的聚焦和关系显现节奏', () => {
    expect(graphTokens.motion.focus).toBeGreaterThanOrEqual(220)
    expect(graphTokens.motion.focus).toBeLessThanOrEqual(280)
    expect(graphTokens.motion.relation).toBeGreaterThanOrEqual(240)
    expect(graphTokens.motion.relation).toBeLessThanOrEqual(320)
  })

  it('减少动态效果时取消缩放、路径绘制和长距离平滑移动', () => {
    expect(getGraphMotionPolicy(true)).toEqual({
      focusScale: 1,
      drawRelationPath: false,
      viewportDuration: 0,
      fadeDuration: 120,
    })
  })
})
