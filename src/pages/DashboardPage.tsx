import { Link } from 'react-router-dom'
import type { Me } from '../types'

export function DashboardPage({ me }: { me: Me }) {
  const modules = [
    { to: '/beds', icon: 'CA', title: 'Camas', text: 'Estado, ubicación y códigos QR', tone: 'teal' },
    { to: '/patients', icon: 'PA', title: 'Pacientes', text: 'Historias clínicas ficticias', tone: 'blue' },
    { to: '/assignments', icon: 'AS', title: 'Asignaciones', text: 'Vinculá pacientes y camas', tone: 'violet' },
    { to: '/scan', icon: 'QR', title: 'Escaneo QR', text: 'Probá una consulta desde la web', tone: 'coral' },
  ]

  return <div className="dashboard">
    <section className="welcome-hero">
      <div>
        <p className="eyebrow eyebrow--light">Hospital AR · entorno local</p>
        <h1>Todo listo para tu demostración</h1>
        <p>Administrá camas, pacientes y asignaciones desde un único lugar. El celular consulta esta misma información al escanear el QR.</p>
        <div className="hero-tags"><span>{me.roles.join(' · ')}</span><span>{me.permissions.length} permisos activos</span></div>
      </div>
      <div className="hero-visual" aria-hidden="true"><div className="pulse-ring"><span>AR</span></div><i /><i /></div>
    </section>

    <div className="demo-notice"><span aria-hidden="true">i</span><div><strong>Entorno académico</strong><p>Usá únicamente información ficticia durante las pruebas.</p></div></div>

    <section>
      <div className="section-heading"><div><p className="eyebrow">Accesos rápidos</p><h2>¿Qué querés hacer?</h2></div><span className="section-caption">Sesión: {me.username}</span></div>
      <div className="module-grid">{modules.map(module => <Link to={module.to} className="module-card" key={module.to}>
        <span className={`module-icon module-icon--${module.tone}`}>{module.icon}</span>
        <div><h3>{module.title}</h3><p>{module.text}</p></div><span className="module-arrow" aria-hidden="true">→</span>
      </Link>)}</div>
    </section>

    <section className="info-strip">
      <div><span className="info-icon">✓</span><div><strong>API conectada</strong><small>Backend local en funcionamiento</small></div></div>
      <div><span className="info-icon">⌁</span><div><strong>Red privada</strong><small>Preparada para conectar el celular</small></div></div>
      <div><span className="info-icon">◈</span><div><strong>Datos protegidos</strong><small>Contenido ficticio de demostración</small></div></div>
    </section>
  </div>
}
