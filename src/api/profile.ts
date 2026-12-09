import { useMemo } from 'react'
import type { Me } from '../types'
import { useApi, type ApiClient } from './client'

export function profileApi(api: ApiClient) {
  return {
    me: () => api.request<Me>('/me'),
  }
}

export function useProfileApi() {
  const api = useApi()
  return useMemo(() => profileApi(api), [api])
}
