import { useMemo } from 'react'
import type { Bed, BedInput, Page } from '../types'
import { sendJson, useApi, type ApiClient } from './client'

const pageSize = 100

export function bedsApi(api: ApiClient) {
  const page = (number: number) =>
    api.request<Page<Bed>>(number ? `/beds?size=${pageSize}&page=${number}` : `/beds?size=${pageSize}`)
  return {
    /** La primera página de camas. */
    list: async () => (await page(0)).content,
    /** Todas las camas, recorriendo todas las páginas. */
    async listAll() {
      const first = await page(0)
      const remaining = await Promise.all(
        Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, index) => page(index + 1)),
      )
      return [...first.content, ...remaining.flatMap(next => next.content)]
    },
    /** Crea la cama, o la modifica si se indica su `id`. */
    save: (bed: BedInput, id?: string) =>
      api.request<Bed>(id ? `/beds/${id}` : '/beds', sendJson(id ? 'PUT' : 'POST', bed)),
    /** Genera un QR nuevo para la cama; el anterior deja de funcionar. */
    rotateQr: (id: string) => api.request<Bed>(`/beds/${id}/qr-rotations`, { method: 'POST' }),
    qrImage: (id: string) => api.file(`/beds/${id}/qr.svg`),
    downloadQr: (bed: Bed) => api.download(`/beds/${bed.id}/qr.svg`, `hospital-ar-${bed.visibleCode}.svg`),
  }
}

export function useBedsApi() {
  const api = useApi()
  return useMemo(() => bedsApi(api), [api])
}
