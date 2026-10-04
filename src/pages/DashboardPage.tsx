import { Link } from 'react-router-dom'
import type { Me } from '../types'

export function DashboardPage({ me }: { me: Me }) {
  const modules = [
    { to: '/beds', icon: 'CA', title: 'Camas', text: 'Estado, ubicación y códigos QR', tone: 'teal' },
    { to: '/patients', icon: 'PA', title: 'Pacientes', text: 'Historias clínicas', tone: 'blue' },
    { to: '/assignments', icon: 'AS', title: 'Asignaciones', text: 'Vinculá pacientes y camas', tone: 'violet' },
    { to: '/scan', icon: 'QR', title: 'Escaneo QR', text: 'Consultá información desde la web', tone: 'coral' },
  ]

  return <div className="dashboard">
    <section className="welcome-hero">
      <div>
        <p className="eyebrow eyebrow--light">Hospital AR · gestión clínica</p>
        <h1>Gestioná tu espacio clínico</h1>
        <p>Administrá camas, pacientes y asignaciones desde un único lugar. El celular consulta esta misma información al escanear el QR.</p>
        <div className="hero-tags"><span>{me.roles.join(' · ')}</span><span>{me.permissions.length} permisos activos</span></div>
      </div>
      <div className="hero-visual" aria-hidden="true"><div className="pulse-ring"><span>AR</span></div><i /><i /></div>
    </section>

    <section>
      <div className="section-heading"><div><p className="eyebrow">Accesos rápidos</p><h2>¿Qué querés hacer?</h2></div><span className="section-caption">Sesión: {me.username}</span></div>
      <div className="module-grid">{modules.map(module => <Link to={module.to} className="module-card" key={module.to}>
        <span className={`module-icon module-icon--${module.tone}`}>{module.icon}</span>
        <div><h3>{module.title}</h3><p>{module.text}</p></div><span className="module-arrow" aria-hidden="true">→</span>
      </Link>)}</div>
    </section>

    <section className="info-strip">
      <div><span className="info-icon">✓</span><div><strong>API conectada</strong><small>Servicio disponible</small></div></div>
      <div><span className="info-icon">⌁</span><div><strong>Consulta QR</strong><small>Información disponible al escanear el QR</small></div></div>
      <div><span className="info-icon">◈</span><div><strong>Gestión centralizada</strong><small>Camas, pacientes y asignaciones</small></div></div>
    </section>
  </div>
}
