import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CButton, CSpinner } from '@coreui/react'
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
import { canAccessRootArea } from './authorization'

export default function App() {
  const auth = useAuth()
  if (!auth.ready) return <LoadingScreen label="Preparando Hospital AR" />
  if (!auth.authenticated) return <main className="login-screen"><section className="login-card"><div className="brand-mark brand-mark--large" aria-hidden="true">H+</div><p className="eyebrow">Plataforma clínica</p><h1>Hospital AR</h1><p>Administrá la información clínica y la actividad de tu hospital.</p><CButton className="primary-action" onClick={() => void auth.login()}>Iniciar sesión</CButton></section></main>
  return <AuthenticatedApp />
}

function LoadingScreen({ label }: { label: string }) {
  return <div className="loading-screen"><CSpinner color="info" /><span>{label}</span></div>
}

function AuthenticatedApp() {
  const { request } = useApi(); const [me, setMe] = useState<Me>(); const [error, setError] = useState('')
  useEffect(() => { void request<Me>('/me').then(setMe).catch(e => setError(String(e.message))) }, [request])
  if (error) return <main className="login-screen"><section className="login-card"><p className="eyebrow">No pudimos conectar</p><h1>Backend no disponible</h1><p className="text-danger">{error}</p><small>Comprobá que la aplicación Spring Boot esté ejecutándose en el puerto 8080.</small></section></main>
  if (!me) return <LoadingScreen label="Cargando tu espacio de trabajo" />
  const root = canAccessRootArea(me)
  return <BrowserRouter><Routes><Route element={<Layout me={me} />}><Route index element={<DashboardPage me={me} />} /><Route path="beds" element={<BedsPage />} /><Route path="patients" element={<PatientsPage />} /><Route path="patients/:patientId/record" element={<PatientRecordPage />} /><Route path="assignments" element={<AssignmentsPage />} /><Route path="scan" element={<ScanPage />} /><Route path="users" element={root ? <UsersPage /> : <Navigate to="/" />} /><Route path="audit" element={root ? <AuditPage /> : <Navigate to="/" />} /><Route path="*" element={<Navigate to="/" />} /></Route></Routes></BrowserRouter>
}
