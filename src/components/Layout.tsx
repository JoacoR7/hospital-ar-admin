import { CButton, CContainer, CHeader, CHeaderBrand, CNavItem, CNavLink } from '@coreui/react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import type { Me } from '../types'
import { isRoot } from '../authorization'

export function Layout({ me }: { me: Me }) {
  const { logout } = useAuth()
  const root = isRoot(me)
  return <>
    <CHeader className="px-4 py-2 border-bottom">
      <CHeaderBrand>Hospital AR</CHeaderBrand>
      <nav className="d-flex gap-2 flex-wrap">
        <CNavItem><CNavLink as={NavLink} to="/">Inicio</CNavLink></CNavItem>
        <CNavItem><CNavLink as={NavLink} to="/beds">Camas</CNavLink></CNavItem>
        <CNavItem><CNavLink as={NavLink} to="/patients">Pacientes</CNavLink></CNavItem>
        <CNavItem><CNavLink as={NavLink} to="/assignments">Asignaciones</CNavLink></CNavItem>
        <CNavItem><CNavLink as={NavLink} to="/scan">Escaneo</CNavLink></CNavItem>
        {root && <CNavItem><CNavLink as={NavLink} to="/users">Usuarios</CNavLink></CNavItem>}
        {root && <CNavItem><CNavLink as={NavLink} to="/audit">Auditoría</CNavLink></CNavItem>}
      </nav>
      <div className="ms-auto d-flex align-items-center gap-2"><span>{me.displayName} · {me.roles.join(', ')}</span><CButton size="sm" color="secondary" onClick={() => void logout()}>Salir</CButton></div>
    </CHeader>
    <CContainer className="py-4"><Outlet context={{ me }} /></CContainer>
  </>
}
