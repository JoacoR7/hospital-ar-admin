import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

export function PageHeader({ title, description, icon, children }: { title: string; description: string; icon: IconName; children?: ReactNode }) {
  return <div className="page-heading"><div className="page-heading-copy"><span className="page-heading-icon"><Icon name={icon} size={25} /></span><div><p className="eyebrow">Espacio de trabajo</p><h1>{title}</h1><p className="page-description">{description}</p></div></div>{children}</div>
}

const statuses: Record<string, { label: string; tone: string }> = {
  AVAILABLE: { label: 'Disponible', tone: 'green' },
  OCCUPIED: { label: 'Ocupada', tone: 'blue' },
  OUT_OF_SERVICE: { label: 'Fuera de servicio', tone: 'amber' },
  DISABLED: { label: 'Deshabilitada', tone: 'gray' },
}

export function StatusBadge({ status }: { status: string }) {
  const value = statuses[status] ?? { label: status, tone: 'gray' }
  return <span className={`status-badge status-badge--${value.tone}`}><i />{value.label}</span>
}

export function EmptyState({ text, loading = false }: { text: string; loading?: boolean }) {
  return <div className="empty-state" role="status"><Icon name={loading ? 'refresh' : 'search'} size={28} /><strong>{loading ? 'Cargando información…' : text}</strong>{!loading && <span>Los registros aparecerán en esta sección.</span>}</div>
}
