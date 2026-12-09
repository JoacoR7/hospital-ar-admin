import { describe, expect, it } from 'vitest'
import type { Bed, BedStatus } from '../../types'
import { summarizeOccupancy } from './occupancy'

const bed = (status: BedStatus): Bed => ({
  id: status,
  visibleCode: status,
  sector: '',
  room: '',
  status,
  qrVersion: 1,
  qrRotatedAt: '',
  version: 0,
})

describe('summarizeOccupancy', () => {
  it('cuenta las camas por estado y redondea el porcentaje de ocupación', () => {
    expect(summarizeOccupancy([bed('OCCUPIED'), bed('AVAILABLE'), bed('OUT_OF_SERVICE')])).toEqual({
      total: 3,
      available: 1,
      occupied: 1,
      other: 1,
      percent: 33,
    })
  })

  it('informa 0 % cuando no hay camas', () => {
    expect(summarizeOccupancy([])).toEqual({ total: 0, available: 0, occupied: 0, other: 0, percent: 0 })
  })
})
