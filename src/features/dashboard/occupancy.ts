import type { Bed } from '../../types'

export type Occupancy = { total: number; available: number; occupied: number; other: number; percent: number }

/** Cuántas camas hay disponibles, ocupadas y en otro estado, y el porcentaje de ocupación. */
export function summarizeOccupancy(beds: Bed[]): Occupancy {
  const available = beds.filter(bed => bed.status === 'AVAILABLE').length
  const occupied = beds.filter(bed => bed.status === 'OCCUPIED').length
  return {
    total: beds.length,
    available,
    occupied,
    other: beds.length - available - occupied,
    percent: beds.length ? Math.round((occupied / beds.length) * 100) : 0,
  }
}
