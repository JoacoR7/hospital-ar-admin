import { useAuth } from '../auth/AuthProvider'
import { useCallback } from 'react'

const baseUrl = import.meta.env.VITE_API_URL ?? '/api/v1'

export function useApi() {
  const { freshToken, logout } = useAuth()
  const authenticatedFetch = useCallback(async function authenticatedFetch(path: string, init: RequestInit = {}) {
    const token = await freshToken()
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...init.headers },
    })
    if (response.status === 401) { await logout(); throw new Error('La sesión venció') }
    if (!response.ok) {
      const problem = await response.json().catch(() => ({})) as { detail?: string }
      throw new Error(problem.detail ?? `Error ${response.status}`)
    }
    return response
  }, [freshToken, logout])
  const request = useCallback(async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await authenticatedFetch(path, {
      ...init,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
    })
    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
  }, [authenticatedFetch])
  const download = useCallback(async function download(path: string, filename: string) {
    const response = await authenticatedFetch(path, { headers: { Accept: 'image/svg+xml' } })
    const objectUrl = URL.createObjectURL(await response.blob())
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.click()
    URL.revokeObjectURL(objectUrl)
  }, [authenticatedFetch])
  return { request, download }
}
