import { createContext, useContext } from 'react'

export type AuthState = {
  ready: boolean
  authenticated: boolean
  token?: string
  localMode: boolean
  login: () => Promise<void>
  loginLocal: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  freshToken: () => Promise<string>
}

export const AuthContext = createContext<AuthState | null>(null)

/** La sesión actual. Sólo se puede usar dentro de `AuthProvider`. */
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider ausente')
  return value
}
