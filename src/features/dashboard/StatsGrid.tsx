import { Icon, type IconName } from '../../shared/components/Icon'
import type { Occupancy } from './occupancy'

type StatsGridProps = { occupancy?: Occupancy; patients?: number; loading: boolean }

/** Las cuatro cifras principales. Sin datos, cada cifra se muestra como un guion. */
export function StatsGrid({ occupancy, patients, loading }: StatsGridProps) {
  const stats: { label: string; value: number | undefined; icon: IconName; tone: string; caption: string }[] = [
    {
      label: 'Camas registradas',
      value: occupancy?.total,
      icon: 'bed',
      tone: 'teal',
      caption: 'Capacidad total registrada',
    },
    {
      label: 'Camas disponibles',
      value: occupancy?.available,
      icon: 'check',
      tone: 'green',
      caption: 'Listas para una asignación',
    },
    {
      label: 'Camas ocupadas',
      value: occupancy?.occupied,
      icon: 'activity',
      tone: 'blue',
      caption: 'Con una asignación activa',
    },
    {
      label: 'Pacientes',
      value: patients,
      icon: 'patients',
      tone: 'violet',
      caption: 'Historias clínicas registradas',
    },
  ]
  return (
    <section className="stats-grid" aria-label="Resumen del hospital" aria-busy={loading}>
      {stats.map(stat => (
        <div className="stat-card" key={stat.label}>
          <div className="stat-top">
            <span>{stat.label}</span>
            <span className={`module-icon module-icon--${stat.tone}`}>
              <Icon name={stat.icon} />
            </span>
          </div>
          <strong className={loading ? 'stat-value skeleton-text' : 'stat-value'}>
            {loading ? '—' : (stat.value ?? '—')}
          </strong>
          <span className="stat-caption">{stat.caption}</span>
        </div>
      ))}
    </section>
  )
}
