import type { ClinicalData } from './patient'

export type DocumentCategory = 'STUDY' | 'CLINICAL_HISTORY' | 'OTHER'

export interface PatientDocument {
  id: string
  fileName: string
  mediaType: string
  sizeBytes: number
  category: DocumentCategory
  description: string
  createdAt: string
  uploadedByName: string
}

export interface HistoryEntry {
  id: string
  title: string
  body: string
  occurredAt: string
  authorName: string
  createdAt: string
  entryType: 'MEDICAL' | 'NURSING'
}

export interface NewHistoryEntry {
  title: string
  body: string
  /** Sin fecha, el backend usa el momento de la carga. */
  occurredAt: string | null
}

export interface ClinicalHistory extends ClinicalData {
  patientId: string
  displayName: string
  fictionalDocument: string
  birthDate: string
  sex: string
  clinicalUpdatedAt: string
  entries: HistoryEntry[]
  documents: PatientDocument[]
  version: number
}
