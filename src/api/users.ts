import { useMemo } from 'react'
import type { NewUser, Page, Role, UserAccount } from '../types'
import { sendJson, useApi, type ApiClient } from './client'

export function usersApi(api: ApiClient) {
  return {
    list: async () => (await api.request<Page<UserAccount>>('/users?size=100')).content,
    create: (user: NewUser) => api.request<UserAccount>('/users', sendJson('POST', user)),
    update: (user: UserAccount, changes: { enabled: boolean; role: Role }) =>
      api.request<UserAccount>(
        `/users/${user.id}`,
        sendJson('PUT', {
          displayName: user.displayName,
          enabled: changes.enabled,
          roles: [changes.role],
          version: user.version,
        }),
      ),
  }
}

export function useUsersApi() {
  const api = useApi()
  return useMemo(() => usersApi(api), [api])
}
