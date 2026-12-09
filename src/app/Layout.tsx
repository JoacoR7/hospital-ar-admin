import { CButton } from '@coreui/react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import type { Me } from '../types'
import { can, isRoot, mainRole, roleLabels } from '../auth/authorization'
import { Icon, type IconName } from '../shared/components/Icon'

export function Layout({ me }: { me: Me }) {
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const root = isRoot(me)
  const role = mainRole(me.roles)
  const links: { to: string; label: string; icon: IconName; end?: boolean }[] = [
    { to: '/', label: 'Vista general', icon: 'grid', end: true },
    { to: '/beds', label: 'Camas', icon: 'bed' },
    { to: '/patients', label: 'Pacientes', icon: 'patients' },
    ...(can(me, 'ASSIGNMENT_WRITE') ? [{ to: '/assignments', label: 'Asignaciones', icon: 'link' as const }] : []),
    { to: '/scan', label: 'Consulta QR', icon: 'qr' },
  ]
  const adminLinks: typeof links = root
    ? [
        { to: '/users', label: 'Usuarios', icon: 'shield' },
        { to: '/audit', label: 'Auditoría', icon: 'audit' },
      ]
    : []
  const activeLabel = [...links, ...adminLinks].find(link => link.to === pathname)?.label ?? 'Vista general'
  const initials = me.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(name => name[0])
    .join('')
    .toUpperCase()
  const renderLink = (link: (typeof links)[number]) => (
    <NavLink
      key={link.to}
      to={link.to}
      end={link.end}
      className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
    >
      <Icon name={link.icon} />
      <span>{link.label}</span>
      <Icon name="chevron" size={14} />
    </NavLink>
  )

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Ir al contenido
      </a>
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="Hospital AR, inicio">
          <div className="brand-mark" aria-hidden="true">
            <Icon name="plus" size={27} />
          </div>
          <div>
            <strong>
              Hospital<span>AR</span>
            </strong>
            <small>Gestión clínica conectada</small>
          </div>
        </Link>
        <nav className="sidebar-nav" aria-label="Navegación principal">
          <p className="nav-section-label">Principal</p>
          {links.map(renderLink)}
          {root && (
            <>
              <p className="nav-section-label nav-section-label--admin">Administración</p>
              {adminLinks.map(renderLink)}
            </>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-feature">
            <span className="feature-icon">
              <Icon name="qr" size={23} />
            </span>
            <strong>Del QR a la información</strong>
            <p>Conectá la gestión con la experiencia en realidad aumentada.</p>
            <Link to="/scan">
              Consultar un código <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="sidebar-note">
            <span className="status-dot" />
            <span>Espacio de trabajo</span>
            <span className="version-label">v0.1</span>
          </div>
        </div>
      </aside>
      <div className="app-content">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Espacio de trabajo</span>
            <Icon name="chevron" size={13} />
            <strong>{activeLabel}</strong>
          </div>
          <div className="user-area">
            <span className="session-badge">
              <span className="status-dot" />
              Sesión activa
            </span>
            <div className="user-divider" />
            <div className="avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="user-copy">
              <strong>{me.displayName}</strong>
              <span>{role ? roleLabels[role] : 'Sin perfil'}</span>
            </div>
            <CButton className="logout-button" size="sm" title="Cerrar sesión" onClick={() => void logout()}>
              <Icon name="logout" size={17} />
              <span>Salir</span>
            </CButton>
          </div>
        </header>
        <main id="main-content" className="content-container" tabIndex={-1}>
          <Outlet context={{ me }} />
        </main>
        <footer className="app-footer">
          <span>
            Hospital AR <span className="footer-separator">/</span> Gestión clínica conectada
          </span>
        </footer>
      </div>
    </div>
  )
}
