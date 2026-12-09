import type { Bed, BedStatus } from './bed'
import type { ClinicalData } from './patient'

export interface ScanPatient extends ClinicalData {
  patientId: string
  displayName: string
  age: number
  sex: string
}

/** Resultado de consultar un QR: la cama y, si está ocupada, su paciente. */
export interface ScanResult {
  outcome: BedStatus
  scannedAt: string
  bed: Pick<Bed, 'visibleCode' | 'sector' | 'room' | 'status'>
  patient?: ScanPatient
}
