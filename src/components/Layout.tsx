import { CButton, CContainer } from '@coreui/react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import type { Me } from '../types'
import { isRoot } from '../authorization'

export function Layout({ me }: { me: Me }) {
  const { logout } = useAuth()
  const root = isRoot(me)
  const links = [
    { to: '/', label: 'Inicio', icon: 'IN', end: true },
    { to: '/beds', label: 'Camas', icon: 'CA' },
    { to: '/patients', label: 'Pacientes', icon: 'PA' },
    { to: '/assignments', label: 'Asignaciones', icon: 'AS' },
    { to: '/scan', label: 'Escaneo QR', icon: 'QR' },
    ...(root ? [{ to: '/users', label: 'Usuarios', icon: 'US' }, { to: '/audit', label: 'Auditoría', icon: 'AU' }] : []),
  ]

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">H+</div>
        <div><strong>Hospital AR</strong><span>Gestión clínica</span></div>
      </div>
      <nav className="sidebar-nav" aria-label="Navegación principal">
        {links.map(link => <NavLink key={link.to} to={link.to} end={link.end} aria-label={link.label} title={link.label} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <span className="nav-icon" aria-hidden="true">{link.icon}</span><span>{link.label}</span>
        </NavLink>)}
      </nav>
      <div className="sidebar-note"><span className="status-dot" /> Entorno local</div>
    </aside>
    <div className="app-content">
      <header className="topbar">
        <div><p className="eyebrow">Panel administrativo</p><strong>Bienvenido, {me.displayName}</strong></div>
        <div className="user-area">
          <div className="avatar" aria-hidden="true">{me.displayName.slice(0, 1).toUpperCase()}</div>
          <div className="user-copy"><strong>{me.displayName}</strong><span>{me.roles.join(' · ')}</span></div>
          <CButton className="logout-button" size="sm" onClick={() => void logout()}>Salir</CButton>
        </div>
      </header>
      <CContainer fluid className="content-container"><Outlet context={{ me }} /></CContainer>
    </div>
  </div>
}
