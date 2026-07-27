import { describe, expect, it } from 'vitest'
import { buildGraphFocusStateFromEdges } from '../../src/graph/focus/buildFocusState'

describe('graph focus state', () => {
  it('derives selected, first-degree, and unrelated levels from relation edges only', () => {
    const state = buildGraphFocusStateFromEdges('k1', ['k1', 'k2', 'k3', 'domain:d1'], [
      { source: 'domain:d1', target: 'k1', data: { kind: 'membership' } },
      { source: 'k1', target: 'k2', data: { kind: 'relation' } },
      { source: 'k1', target: 'k1', data: { kind: 'relation' } },
    ])

    expect(Object.fromEntries(state)).toEqual({
      k1: 'selected',
      k2: 'first',
      k3: 'unrelated',
      'domain:d1': 'unrelated',
    })
  })
})
