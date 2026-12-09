export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'OUT_OF_SERVICE' | 'DISABLED'

export interface Bed {
  id: string
  visibleCode: string
  sector: string
  room: string
  status: BedStatus
  qrVersion: number
  qrRotatedAt: string
  version: number
}

/** Datos para crear una cama o, con `version`, modificarla. */
export interface BedInput {
  visibleCode: string
  sector: string
  room: string
  status: BedStatus
  version?: number
}
