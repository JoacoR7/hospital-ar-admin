import { FormEvent, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CButton, CFormInput, CFormLabel, CSpinner } from '@coreui/react'
import { useAuth } from './auth/AuthProvider'
import { Layout } from './components/Layout'
import { useApi } from './services/api'
import type { Me } from './types'
import { DashboardPage } from './pages/DashboardPage'
import { BedsPage } from './pages/BedsPage'
import { PatientsPage } from './pages/PatientsPage'
import { PatientRecordPage } from './pages/PatientRecordPage'
import { ScanPage } from './pages/ScanPage'
import { AuditPage, UsersPage } from './pages/AdminPages'
import { AssignmentsPage } from './pages/AssignmentsPage'
import { can, canAccessRootArea } from './authorization'

export default function App() {
  const auth = useAuth()
  if (!auth.ready) return <LoadingScreen label="Preparando Hospital AR" />
  if (!auth.authenticated) return <main className="login-screen"><section className="login-card"><div className="brand-mark brand-mark--large" aria-hidden="true">H+</div><p className="eyebrow">Plataforma clínica</p><h1>Hospital AR</h1><p>Administrá la información clínica y la actividad de tu hospital.</p>{auth.localMode ? <LocalLogin /> : <CButton className="primary-action" onClick={() => void auth.login()}>Iniciar sesión</CButton>}</section></main>
  return <AuthenticatedApp />
}

function LocalLogin() {
  const { loginLocal } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError(''); setBusy(true)
    try { await loginLocal(String(data.get('username')), String(data.get('password'))) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible iniciar sesión'); setBusy(false) }
  }
  return <form className="login-form" onSubmit={event => void submit(event)}>
    <CFormLabel htmlFor="login-username">Usuario</CFormLabel><CFormInput id="login-username" name="username" required maxLength={120} autoComplete="username" autoFocus />
    <CFormLabel htmlFor="login-password">Contraseña</CFormLabel><CFormInput id="login-password" name="password" type="password" required maxLength={128} autoComplete="current-password" />
    {error && <p className="text-danger" role="alert">{error}</p>}
    <CButton className="primary-action" type="submit" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</CButton>
  </form>
}

function LoadingScreen({ label }: { label: string }) {
  return <div className="loading-screen"><CSpinner color="info" /><span>{label}</span></div>
}

function AuthenticatedApp() {
  const { logout } = useAuth(); const { request } = useApi(); const [me, setMe] = useState<Me>(); const [error, setError] = useState('')
  useEffect(() => { void request<Me>('/me').then(setMe).catch(e => setError(String(e.message))) }, [request])
  if (me && !me.roles.length) return <main className="login-screen"><section className="login-card"><h1>Sin acceso</h1><p>Tu usuario no tiene un perfil asignado.</p><CButton className="primary-action" onClick={() => void logout()}>Salir</CButton></section></main>
  if (error) return <main className="login-screen"><section className="login-card"><p className="eyebrow">No pudimos conectar</p><h1>Backend no disponible</h1><p className="text-danger">{error}</p><small>Comprobá que la aplicación Spring Boot esté ejecutándose en el puerto 8080.</small></section></main>
  if (!me) return <LoadingScreen label="Cargando tu espacio de trabajo" />
  const root = canAccessRootArea(me)
  return <BrowserRouter><Routes><Route element={<Layout me={me} />}><Route index element={<DashboardPage me={me} />} /><Route path="beds" element={<BedsPage />} /><Route path="patients" element={<PatientsPage />} /><Route path="patients/:patientId/record" element={<PatientRecordPage />} /><Route path="assignments" element={can(me, 'ASSIGNMENT_WRITE') ? <AssignmentsPage /> : <Navigate to="/" />} /><Route path="scan" element={<ScanPage />} /><Route path="users" element={root ? <UsersPage /> : <Navigate to="/" />} /><Route path="audit" element={root ? <AuditPage /> : <Navigate to="/" />} /><Route path="*" element={<Navigate to="/" />} /></Route></Routes></BrowserRouter>
}
