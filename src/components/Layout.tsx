import { CButton, CContainer } from '@coreui/react'
import type { ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import type { Me } from '../types'
import { isRoot } from '../authorization'

type SidebarIconName = 'home' | 'bed' | 'patient' | 'assignment' | 'scan' | 'users' | 'audit'

const iconPaths: Record<SidebarIconName, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 21v-7h6v7" /></>,
  bed: <><path d="M3 5v15M21 12v8M3 17h18M3 12h18v5H3z" /><path d="M6 9h5a2 2 0 0 1 2 2v1H6z" /></>,
  patient: <><circle cx="10" cy="7" r="3" /><path d="M4 20v-2a6 6 0 0 1 12 0v2H4zM19 5v6M16 8h6" /></>,
  assignment: <><rect x="3" y="4" width="7" height="7" rx="1" /><rect x="14" y="13" width="7" height="7" rx="1" /><path d="M10 7h5a3 3 0 0 1 3 3v3M14 10l4 3 3-4" /></>,
  scan: <><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" /><rect x="8" y="8" width="8" height="8" rx="1" /><path d="M11 11h2v2h-2z" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2H3zM17 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1h-3" /></>,
  audit: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 10h6M9 14h4M9 18h6" /></>,
}

function SidebarIcon({ name }: { name: SidebarIconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>
}

export function Layout({ me }: { me: Me }) {
  const { logout } = useAuth()
  const root = isRoot(me)
  const links: { to: string, label: string, icon: SidebarIconName, end?: boolean }[] = [
    { to: '/', label: 'Inicio', icon: 'home', end: true },
    { to: '/beds', label: 'Camas', icon: 'bed' },
    { to: '/patients', label: 'Pacientes', icon: 'patient' },
    { to: '/assignments', label: 'Asignaciones', icon: 'assignment' },
    { to: '/scan', label: 'Escaneo QR', icon: 'scan' },
    ...(root ? [{ to: '/users', label: 'Usuarios', icon: 'users' as const }, { to: '/audit', label: 'Auditoría', icon: 'audit' as const }] : []),
  ]

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">H+</div>
        <div><strong>Hospital AR</strong><span>Gestión clínica</span></div>
      </div>
      <nav className="sidebar-nav" aria-label="Navegación principal">
        {links.map(link => <NavLink key={link.to} to={link.to} end={link.end} aria-label={link.label} title={link.label} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          <span className="sidebar-item-icon"><SidebarIcon name={link.icon} /></span><span>{link.label}</span>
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
