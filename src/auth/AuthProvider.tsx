import Keycloak from 'keycloak-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type AuthState = {
  ready: boolean
  authenticated: boolean
  token?: string
  localMode: boolean
  login: () => Promise<void>
  loginLocal: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  freshToken: () => Promise<string>
}

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8081',
  realm: import.meta.env.VITE_KEYCLOAK_REALM ?? 'hospital-ar',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'hospital-ar-web',
})
const localMode = import.meta.env.VITE_LOCAL_MODE !== 'false'

const apiUrl = import.meta.env.VITE_API_URL ?? '/api/v1'
const sessionKey = 'hospital-ar-local-session'
type LocalSession = { accessToken: string; expiresAt: string }

function storedSession(): LocalSession | undefined {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null') as LocalSession | null
    if (session?.accessToken && Date.parse(session.expiresAt) > Date.now()) return session
  } catch { /* una sesión ilegible equivale a no tener sesión */ }
  sessionStorage.removeItem(sessionKey)
  return undefined
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [token, setToken] = useState<string>()

  useEffect(() => {
    if (localMode) {
      const session = storedSession()
      setAuthenticated(!!session)
      setToken(session?.accessToken)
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
  const loginLocal = useCallback(async (username: string, password: string) => {
    const response = await fetch(`${apiUrl}/auth/login`, {
      method: 'POST', cache: 'no-store',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, client: 'WEB' }),
    })
    if (!response.ok) {
      const problem = await response.json().catch(() => ({})) as { detail?: string }
      throw new Error(problem.detail ?? 'No pudimos conectar con el servidor')
    }
    const session = await response.json() as LocalSession
    sessionStorage.setItem(sessionKey, JSON.stringify(session))
    setToken(session.accessToken)
    setAuthenticated(true)
  }, [])
  const logout = useCallback(async () => {
    setToken(undefined)
    setAuthenticated(false)
    if (localMode) { sessionStorage.removeItem(sessionKey); return }
    await keycloak.logout({ redirectUri: window.location.origin })
  }, [])
  const freshToken = useCallback(async () => {
    if (localMode) {
      const session = storedSession()
      if (!session) { setToken(undefined); setAuthenticated(false); throw new Error('La sesión venció') }
      return session.accessToken
    }
    const refreshed = await keycloak.updateToken(30)
    if (refreshed) setToken(keycloak.token)
    if (!keycloak.token) throw new Error('Sesión no disponible')
    return keycloak.token
  }, [])

  const value = useMemo(() => ({ ready, authenticated, token, localMode, login, loginLocal, logout, freshToken }), [ready, authenticated, token, login, loginLocal, logout, freshToken])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider ausente')
  return value
}
