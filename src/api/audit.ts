import { useMemo } from 'react'
import type { AuditEvent, Page } from '../types'
import { useApi, type ApiClient } from './client'

export function auditApi(api: ApiClient) {
  return {
    list: async () => (await api.request<Page<AuditEvent>>('/audit-events?size=100')).content,
  }
}

export function useAuditApi() {
  const api = useApi()
  return useMemo(() => auditApi(api), [api])
}
