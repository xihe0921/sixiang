import { describe, expect, it } from 'vitest'
import { isDomainRoute } from '../../src/routing/pageRoutes'

describe('AppShell route actions', () => {
  it('identifies individual domain pages so their global actions can be hidden', () => {
    expect(isDomainRoute('/domain/economics')).toBe(true)
    expect(isDomainRoute('/')).toBe(false)
    expect(isDomainRoute('/settings')).toBe(false)
  })
})
