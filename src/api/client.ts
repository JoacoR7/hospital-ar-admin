import { useCallback, useMemo } from 'react'
import { useAuth } from '../auth/useAuth'
import { saveBlob } from '../shared/utils/files'

const baseUrl = import.meta.env.VITE_API_URL ?? '/api/v1'

export interface ApiClient {
  /** Pedido JSON. Devuelve el cuerpo de la respuesta, o `undefined` si el servidor responde 204. */
  request<T>(path: string, init?: RequestInit): Promise<T>
  /** Descarga un archivo del servidor con el nombre indicado. */
  download(path: string, filename: string): Promise<void>
  /** Envía un formulario con archivos (multipart). */
  upload<T>(path: string, data: FormData): Promise<T>
  /** Obtiene un archivo del servidor sin descargarlo. */
  file(path: string): Promise<Blob>
}

/** Opciones de un pedido que envía `body` como JSON. */
export const sendJson = (method: 'POST' | 'PUT', body: unknown): RequestInit => ({ method, body: JSON.stringify(body) })

/**
 * Cliente HTTP autenticado. Agrega el token de la sesión, la cierra si el servidor responde 401 y convierte las
 * respuestas de error en un `Error` con el mensaje (`detail`) que envía el backend.
 */
export function useApi(): ApiClient {
  const { freshToken, logout } = useAuth()

  const authenticatedFetch = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const token = await freshToken()
      const response = await fetch(`${baseUrl}${path}`, {
        cache: 'no-store',
        ...init,
        headers: { Authorization: `Bearer ${token}`, ...init.headers },
      })
      if (response.status === 401) {
        await logout()
        throw new Error('La sesión venció')
      }
      if (!response.ok) {
        const problem = (await response.json().catch(() => ({}))) as { detail?: string }
        throw new Error(problem.detail ?? `Error ${response.status}`)
      }
      return response
    },
    [freshToken, logout],
  )

  const request = useCallback(
    async <T>(path: string, init: RequestInit = {}): Promise<T> => {
      const response = await authenticatedFetch(path, {
        ...init,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
      })
      if (response.status === 204) return undefined as T
      return response.json() as Promise<T>
    },
    [authenticatedFetch],
  )

  const download = useCallback(
    async (path: string, filename: string) => {
      const response = await authenticatedFetch(path, { headers: { Accept: '*/*' } })
      saveBlob(await response.blob(), filename)
    },
    [authenticatedFetch],
  )

  const upload = useCallback(
    async <T>(path: string, data: FormData): Promise<T> => {
      const response = await authenticatedFetch(path, { method: 'POST', body: data })
      return response.json() as Promise<T>
    },
    [authenticatedFetch],
  )

  const file = useCallback(
    async (path: string): Promise<Blob> => {
      return (await authenticatedFetch(path, { headers: { Accept: '*/*' } })).blob()
    },
    [authenticatedFetch],
  )

  return useMemo(() => ({ request, download, upload, file }), [request, download, upload, file])
}
