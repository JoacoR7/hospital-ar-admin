import { useMemo } from 'react'
import type { Page, Patient, PatientInput } from '../types'
import { sendJson, useApi, type ApiClient } from './client'

export function patientsApi(api: ApiClient) {
  return {
    list: async () => (await api.request<Page<Patient>>('/patients?size=100')).content,
    /** Cantidad total de pacientes, sin traer sus datos. */
    count: async () => (await api.request<Page<Patient>>('/patients?size=1')).totalElements,
    /** Crea el paciente, o lo modifica si se indica su `id`. */
    save: (patient: PatientInput, id?: string) =>
      api.request<Patient>(id ? `/patients/${id}` : '/patients', sendJson(id ? 'PUT' : 'POST', patient)),
  }
}

export function usePatientsApi() {
  const api = useApi()
  return useMemo(() => patientsApi(api), [api])
}
