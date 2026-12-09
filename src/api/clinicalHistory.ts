import { useMemo } from 'react'
import type { ClinicalHistory, NewHistoryEntry, PatientDocument, VitalSigns } from '../types'
import { sendJson, useApi, type ApiClient } from './client'

export function clinicalHistoryApi(api: ApiClient) {
  return {
    get: (patientId: string) => api.request<ClinicalHistory>(`/patients/${patientId}/clinical-history`),
    addEntry: (patientId: string, entry: NewHistoryEntry) =>
      api.request(`/patients/${patientId}/clinical-history/entries`, sendJson('POST', entry)),
    updateVitalSigns: (patientId: string, values: VitalSigns, version: number) =>
      api.request(`/patients/${patientId}/vital-signs`, sendJson('PUT', { ...values, version })),
    /** `data` lleva el archivo (`file`), su categoría y una descripción opcional. */
    uploadDocument: (patientId: string, data: FormData) => api.upload(`/patients/${patientId}/documents`, data),
    documentContent: (patientId: string, documentId: string) =>
      api.file(`/patients/${patientId}/documents/${documentId}/content`),
    downloadDocument: (patientId: string, document: PatientDocument) =>
      api.download(`/patients/${patientId}/documents/${document.id}/content?download=true`, document.fileName),
    /** La historia clínica completa exportada en PDF. */
    pdf: (patientId: string) => api.file(`/patients/${patientId}/clinical-history.pdf`),
  }
}

export function useClinicalHistoryApi() {
  const api = useApi()
  return useMemo(() => clinicalHistoryApi(api), [api])
}
