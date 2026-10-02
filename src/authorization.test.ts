import { describe, expect, it } from 'vitest'
import { canAccessRootArea, isRoot } from './authorization'

describe('authorization helpers', () => {
  it('allows ROOT into administrative areas', () => {
    expect(isRoot({ roles: ['ROOT'] })).toBe(true)
    expect(canAccessRootArea({ roles: ['ROOT'] })).toBe(true)
  })

  it('does not treat MEDICO as ROOT', () => {
    expect(isRoot({ roles: ['MEDICO'] })).toBe(false)
    expect(canAccessRootArea({ roles: ['MEDICO'] })).toBe(false)
  })
})
