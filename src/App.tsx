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
import { ScanPage } from './pages/ScanPage'
import { AuditPage, UsersPage } from './pages/AdminPages'
import { AssignmentsPage } from './pages/AssignmentsPage'
import { canAccessRootArea } from './authorization'

export default function App() {
  const auth = useAuth()
  if (!auth.ready) return <div className="p-5"><CSpinner /></div>
  if (!auth.authenticated) return <main className="p-5"><h1>Hospital AR</h1><p>Administración del prototipo con datos ficticios.</p><CButton onClick={() => void auth.login()}>Iniciar sesión</CButton></main>
  return <AuthenticatedApp />
}

function AuthenticatedApp() {
  const { request } = useApi(); const [me, setMe] = useState<Me>(); const [error, setError] = useState('')
  useEffect(() => { void request<Me>('/me').then(setMe).catch(e => setError(String(e.message))) }, [request])
  if (error) return <p className="p-5 text-danger">{error}</p>
  if (!me) return <div className="p-5"><CSpinner /></div>
  const root = canAccessRootArea(me)
  return <BrowserRouter><Routes><Route element={<Layout me={me} />}><Route index element={<DashboardPage me={me} />} /><Route path="beds" element={<BedsPage />} /><Route path="patients" element={<PatientsPage />} /><Route path="assignments" element={<AssignmentsPage />} /><Route path="scan" element={<ScanPage />} /><Route path="users" element={root ? <UsersPage /> : <Navigate to="/" />} /><Route path="audit" element={root ? <AuditPage /> : <Navigate to="/" />} /><Route path="*" element={<Navigate to="/" />} /></Route></Routes></BrowserRouter>
}
