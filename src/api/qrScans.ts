import { useMemo } from 'react'
import type { ScanResult } from '../types'
import { sendJson, useApi, type ApiClient } from './client'

export function qrScansApi(api: ApiClient) {
  return {
    /** Resuelve el contenido de un QR (`hospitalar://bed/…`) en la cama y su paciente. */
    scan: (qrPublicId: string) => api.request<ScanResult>('/qr-scans', sendJson('POST', { qrPublicId })),
  }
}

export function useQrScansApi() {
  const api = useApi()
  return useMemo(() => qrScansApi(api), [api])
}
