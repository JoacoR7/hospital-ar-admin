import type { BedStatus } from '../../types'

export type BadgeTone = 'green' | 'blue' | 'amber' | 'gray'

export function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <span className={`status-badge status-badge--${tone}`}>
      <i />
      {label}
    </span>
  )
}

const bedStatuses: Record<BedStatus, { label: string; tone: BadgeTone }> = {
  AVAILABLE: { label: 'Disponible', tone: 'green' },
  OCCUPIED: { label: 'Ocupada', tone: 'blue' },
  OUT_OF_SERVICE: { label: 'Fuera de servicio', tone: 'amber' },
  DISABLED: { label: 'Deshabilitada', tone: 'gray' },
}

export function StatusBadge({ status }: { status: BedStatus }) {
  // Un estado que el panel todavía no conoce se muestra tal cual llega del backend.
  const value = bedStatuses[status] ?? { label: status, tone: 'gray' }
  return <Badge {...value} />
}
