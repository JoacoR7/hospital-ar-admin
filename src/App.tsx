import { AuthenticatedApp } from './app/AuthenticatedApp'
import { useAuth } from './auth/AuthProvider'
import { LoginScreen } from './auth/LoginScreen'
import { LoadingScreen } from './shared/components/LoadingScreen'

export default function App() {
  const auth = useAuth()
  if (!auth.ready) return <LoadingScreen label="Preparando Hospital AR" />
  if (!auth.authenticated) return <LoginScreen />
  return <AuthenticatedApp />
}
