import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Bed, Me, Page, Patient } from '../types'
import { useApi } from '../api/client'
import { Icon, type IconName } from '../shared/components/Icon'
import { EmptyState } from '../shared/components/EmptyState'
import { StatusBadge } from '../shared/components/StatusBadge'
import { can } from '../auth/authorization'

export function DashboardPage({ me }: { me: Me }) {
  const { request } = useApi()
  const [overview, setOverview] = useState<{ beds: Bed[]; patients: number }>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [first, patients] = await Promise.all([request<Page<Bed>>('/beds?size=100'), request<Page<Patient>>('/patients?size=1')])
      const remaining = await Promise.all(Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, index) => request<Page<Bed>>(`/beds?size=100&page=${index + 1}`)))
      setOverview({ beds: [...first.content, ...remaining.flatMap(page => page.content)], patients: patients.totalElements })
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar el resumen') }
    finally { setLoading(false) }
  }, [request])
  useEffect(() => { void load() }, [load])

  const assigns = can(me, 'ASSIGNMENT_WRITE')
  const beds = overview?.beds ?? []
  const available = beds.filter(bed => bed.status === 'AVAILABLE').length
  const occupied = beds.filter(bed => bed.status === 'OCCUPIED').length
  const other = beds.length - available - occupied
  const percent = beds.length ? Math.round(occupied / beds.length * 100) : 0
  const stats: { label: string; value: number | undefined; icon: IconName; tone: string; caption: string }[] = [
    { label: 'Camas registradas', value: overview?.beds.length, icon: 'bed', tone: 'teal', caption: 'Capacidad total registrada' },
    { label: 'Camas disponibles', value: overview ? available : undefined, icon: 'check', tone: 'green', caption: 'Listas para una asignación' },
    { label: 'Camas ocupadas', value: overview ? occupied : undefined, icon: 'activity', tone: 'blue', caption: 'Con una asignación activa' },
    { label: 'Pacientes', value: overview?.patients, icon: 'patients', tone: 'violet', caption: 'Historias clínicas registradas' },
  ]
  const modules: { to: string; icon: IconName; title: string; text: string; tone: string }[] = [
    { to: '/beds', icon: 'bed', title: can(me, 'BED_WRITE') ? 'Gestionar camas' : 'Ver camas', text: 'Ubicaciones, estados y códigos QR', tone: 'teal' },
    { to: '/patients', icon: 'patients', title: 'Ver pacientes', text: 'Información y seguimiento clínico', tone: 'blue' },
    ...(assigns ? [{ to: '/assignments', icon: 'link' as const, title: 'Asignar una cama', text: 'Vinculá pacientes y disponibilidad', tone: 'violet' }] : []),
    { to: '/scan', icon: 'qr', title: 'Consultar un QR', text: 'Accedé a la información vinculada', tone: 'amber' },
  ]
  return <div className="dashboard">
    <div className="dashboard-heading"><div><p className="eyebrow">Tu espacio de trabajo</p><h1>Vista general</h1><p>Una mirada a lo que pasa en tu hospital.</p></div><span className="date-label"><Icon name="calendar" size={17} />{new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</span></div>
    <section className="welcome-grid" aria-label="Bienvenida">
      <div className="welcome-hero"><div className="hero-copy"><p className="eyebrow"><span className="tiny-line" /> Gestión conectada</p><h2>Más cerca de la información.<br /><em>Más tiempo para cuidar.</em></h2><p>Hola, {me.displayName}. {assigns ? 'Administrá camas, pacientes y asignaciones desde un mismo lugar.' : 'Consultá camas y pacientes, y registrá los cuidados de enfermería.'}</p><Link to={assigns ? '/assignments' : '/patients'} className="button-primary">{assigns ? 'Gestionar asignaciones' : 'Ver pacientes'} <Icon name="arrow" size={17} /></Link></div><div className="hero-art" aria-hidden="true"><div className="art-orbit art-orbit--outer" /><div className="art-orbit art-orbit--inner" /><div className="art-cross"><Icon name="plus" size={60} /></div><div className="art-chip art-chip--heart"><Icon name="activity" size={23} /></div><div className="art-chip art-chip--check"><Icon name="check" size={19} /></div><span className="art-dot" /></div></div>
      <Link to="/scan" className="scan-promo"><div className="scan-promo-top"><span className="scan-label">HOSPITAL AR</span><Icon name="arrow" size={18} /></div><div className="scan-art" aria-hidden="true"><span /><Icon name="qr" size={63} /><span /></div><div><h3>La información,<br />a un escaneo.</h3><p>Explorá la consulta por código QR <Icon name="arrow" size={15} /></p></div></Link>
    </section>
    {error && <div className="error-notice" role="alert"><Icon name="info" /><span>No pudimos actualizar el resumen. {error}</span><button onClick={() => void load()}>Reintentar</button></div>}
    <section className="stats-grid" aria-label="Resumen del hospital" aria-busy={loading}>{stats.map(stat => <div className="stat-card" key={stat.label}><div className="stat-top"><span>{stat.label}</span><span className={`module-icon module-icon--${stat.tone}`}><Icon name={stat.icon} /></span></div><strong className={loading ? 'stat-value skeleton-text' : 'stat-value'}>{loading ? '—' : stat.value ?? '—'}</strong><span className="stat-caption">{stat.caption}</span></div>)}</section>
    <div className="dashboard-columns"><section className="panel occupancy-panel"><div className="panel-heading"><div><h2>Disponibilidad de camas</h2><p>Distribución actual del hospital</p></div><Link to="/beds" className="text-link">Ver camas <Icon name="arrow" size={15} /></Link></div>{loading ? <EmptyState loading text="" /> : !overview ? <EmptyState text="Resumen no disponible" /> : <><div className="occupancy-summary"><div><strong>{percent}<span>%</span></strong><p>de ocupación total</p></div><span className="occupancy-total">{occupied} de {beds.length} camas</span></div><div className="occupancy-bar" role="img" aria-label={`${available} disponibles, ${occupied} ocupadas, ${other} no disponibles`}>{beds.length ? <><span style={{ width: `${available / beds.length * 100}%` }} className="bar-available" /><span style={{ width: `${occupied / beds.length * 100}%` }} className="bar-occupied" /><span style={{ width: `${other / beds.length * 100}%` }} className="bar-other" /></> : null}</div><div className="occupancy-legend"><span><i className="bar-available" />Disponibles <strong>{available}</strong></span><span><i className="bar-occupied" />Ocupadas <strong>{occupied}</strong></span><span><i className="bar-other" />Otras <strong>{other}</strong></span></div><div className="bed-preview">{beds.length ? beds.slice(0, 3).map(bed => <div className="bed-preview-row" key={bed.id}><span className="bed-mini-icon"><Icon name="bed" size={19} /></span><div><strong>{bed.visibleCode}</strong><span>{bed.sector} · Hab. {bed.room}</span></div><StatusBadge status={bed.status} /></div>) : <EmptyState text="Todavía no hay camas registradas" />}</div></>}</section>
      <section className="quick-access"><div className="panel-heading"><div><h2>¿Por dónde empezamos?</h2><p>Todo lo que necesitás, a mano</p></div></div><div className="module-grid">{modules.map(module => <Link to={module.to} className="module-card" key={module.to}><span className={`module-icon module-icon--${module.tone}`}><Icon name={module.icon} size={22} /></span><Icon name="arrow" size={17} /><div><h3>{module.title}</h3><p>{module.text}</p></div></Link>)}</div></section></div>
  </div>
}
