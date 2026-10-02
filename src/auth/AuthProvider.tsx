import Keycloak from 'keycloak-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type AuthState = {
  ready: boolean
  authenticated: boolean
  token?: string
  login: () => Promise<void>
  logout: () => Promise<void>
  freshToken: () => Promise<string>
}

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8081',
  realm: import.meta.env.VITE_KEYCLOAK_REALM ?? 'hospital-ar',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'hospital-ar-web',
})
const localMode = import.meta.env.VITE_LOCAL_MODE !== 'false'

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [token, setToken] = useState<string>()

  useEffect(() => {
    if (localMode) {
      setAuthenticated(true)
      setToken('local-development')
      setReady(true)
      return
    }
    keycloak.init({ onLoad: 'check-sso', pkceMethod: 'S256', checkLoginIframe: false })
      .then((ok) => { setAuthenticated(ok); setToken(keycloak.token); setReady(true) })
      .catch(() => setReady(true))
    keycloak.onTokenExpired = () => void keycloak.updateToken(30).then(() => setToken(keycloak.token))
  }, [])

  const login = useCallback(async () => {
    if (!localMode) await keycloak.login({ redirectUri: window.location.origin })
  }, [])
  const logout = useCallback(async () => {
    if (localMode) return
    setToken(undefined)
    setAuthenticated(false)
    await keycloak.logout({ redirectUri: window.location.origin })
  }, [])
  const freshToken = useCallback(async () => {
    if (localMode) return 'local-development'
    const refreshed = await keycloak.updateToken(30)
    if (refreshed) setToken(keycloak.token)
    if (!keycloak.token) throw new Error('Sesión no disponible')
    return keycloak.token
  }, [])

  const value = useMemo(() => ({ ready, authenticated, token, login, logout, freshToken }), [ready, authenticated, token, login, logout, freshToken])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider ausente')
  return value
}
