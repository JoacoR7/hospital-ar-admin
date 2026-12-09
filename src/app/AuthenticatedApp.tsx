import { CButton } from '@coreui/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useProfileApi } from '../api/profile'
import { useAuth } from '../auth/useAuth'
import { can, canAccessRootArea } from '../auth/authorization'
import { AssignmentsPage } from '../features/assignments/AssignmentsPage'
import { AuditPage } from '../features/audit/AuditPage'
import { BedsPage } from '../features/beds/BedsPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { PatientRecordPage } from '../features/patient-record/PatientRecordPage'
import { PatientsPage } from '../features/patients/PatientsPage'
import { ScanPage } from '../features/scan/ScanPage'
import { UsersPage } from '../features/users/UsersPage'
import { LoadingScreen } from '../shared/components/LoadingScreen'
import { useAsync } from '../shared/hooks/useAsync'
import type { Me } from '../types'
import { Layout } from './Layout'

/** Carga el perfil del usuario que inició sesión y, si tiene acceso, muestra el panel. */
export function AuthenticatedApp() {
  const profile = useProfileApi()
  const { data: me, error } = useAsync(profile.me, 'No fue posible cargar tu perfil')

  if (me && !me.roles.length) return <NoProfileScreen />
  if (error) return <BackendUnavailableScreen error={error} />
  if (!me) return <LoadingScreen label="Cargando tu espacio de trabajo" />
  return <AppRoutes me={me} />
}

/** Las pantallas del panel. Las secciones que el perfil no puede usar redirigen a la vista general. */
function AppRoutes({ me }: { me: Me }) {
  const root = canAccessRootArea(me)
  const home = <Navigate to="/" />
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout me={me} />}>
          <Route index element={<DashboardPage />} />
          <Route path="beds" element={<BedsPage />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="patients/:patientId/record" element={<PatientRecordPage />} />
          <Route path="assignments" element={can(me, 'ASSIGNMENT_WRITE') ? <AssignmentsPage /> : home} />
          <Route path="scan" element={<ScanPage />} />
          <Route path="users" element={root ? <UsersPage /> : home} />
          <Route path="audit" element={root ? <AuditPage /> : home} />
          <Route path="*" element={home} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

function NoProfileScreen() {
  const { logout } = useAuth()
  return (
    <main className="login-screen">
      <section className="login-card">
        <h1>Sin acceso</h1>
        <p>Tu usuario no tiene un perfil asignado.</p>
        <CButton className="primary-action" onClick={() => void logout()}>
          Salir
        </CButton>
      </section>
    </main>
  )
}

function BackendUnavailableScreen({ error }: { error: string }) {
  return (
    <main className="login-screen">
      <section className="login-card">
        <p className="eyebrow">No pudimos conectar</p>
        <h1>Backend no disponible</h1>
        <p className="text-danger">{error}</p>
        <small>Comprobá que la aplicación Spring Boot esté ejecutándose en el puerto 8080.</small>
      </section>
    </main>
  )
}
