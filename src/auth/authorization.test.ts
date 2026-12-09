import { describe, expect, it } from 'vitest'
import { can, canAccessRootArea, isRoot, mainRole } from './authorization'

describe('authorization helpers', () => {
  it('allows ROOT into administrative areas', () => {
    expect(isRoot({ roles: ['ROOT'] })).toBe(true)
    expect(canAccessRootArea({ roles: ['ROOT'] })).toBe(true)
  })

  it('does not treat clinical roles as ROOT', () => {
    expect(isRoot({ roles: ['MEDICO'] })).toBe(false)
    expect(canAccessRootArea({ roles: ['MEDICO'] })).toBe(false)
    expect(canAccessRootArea({ roles: ['ENFERMERO'] })).toBe(false)
  })

  it('picks the widest role and never assumes one', () => {
    expect(mainRole(['ENFERMERO', 'ROOT'])).toBe('ROOT')
    expect(mainRole(['ENFERMERO'])).toBe('ENFERMERO')
    expect(mainRole([])).toBeUndefined()
  })

  it('follows the permissions reported by the backend', () => {
    const nurse = { permissions: ['VITAL_SIGNS_WRITE'] }
    expect(can(nurse, 'VITAL_SIGNS_WRITE')).toBe(true)
    expect(can(nurse, 'PATIENT_WRITE')).toBe(false)
  })
})
