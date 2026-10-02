import { CAlert, CCard, CCardBody, CCardTitle, CCol, CRow } from '@coreui/react'
import type { Me } from '../types'

export function DashboardPage({ me }: { me: Me }) {
  return <>
    <CAlert color="warning">Prototipo académico. Usar únicamente datos ficticios.</CAlert>
    <CRow><CCol md={8}><CCard><CCardBody><CCardTitle>Administración Hospital AR</CCardTitle><p>Sesión activa como {me.displayName}. Permisos efectivos: {me.permissions.join(', ')}.</p><p>La seguridad y el filtrado de datos se aplican en la API.</p></CCardBody></CCard></CCol></CRow>
  </>
}
