import { useMemo } from 'react'
import type { Assignment, NewAssignment } from '../types'
import { sendJson, useApi, type ApiClient } from './client'

export function assignmentsApi(api: ApiClient) {
  return {
    /** Todas las asignaciones de una cama, incluidas las finalizadas. */
    forBed: (bedId: string) => api.request<Assignment[]>(`/beds/${bedId}/assignments`),
    create: (assignment: NewAssignment) => api.request('/bed-assignments', sendJson('POST', assignment)),
    end: (assignment: Assignment, reason: string) =>
      api.request(
        `/bed-assignments/${assignment.id}/end`,
        sendJson('POST', { assignmentVersion: assignment.version, reason }),
      ),
  }
}

export function useAssignmentsApi() {
  const api = useApi()
  return useMemo(() => assignmentsApi(api), [api])
}
