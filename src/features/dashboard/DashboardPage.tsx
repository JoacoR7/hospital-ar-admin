import { can } from '../../auth/authorization'
import { useMe } from '../../auth/useMe'
import { Icon } from '../../shared/components/Icon'
import { formatLongDate } from '../../shared/utils/format'
import { OccupancyPanel } from './OccupancyPanel'
import { QuickAccess } from './QuickAccess'
import { StatsGrid } from './StatsGrid'
import { useDashboard } from './useDashboard'
import { WelcomeSection } from './WelcomeSection'

export function DashboardPage() {
  const me = useMe()
  const canAssign = can(me, 'ASSIGNMENT_WRITE')
  const { overview, beds, occupancy, error, loading, reload } = useDashboard()

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">Tu espacio de trabajo</p>
          <h1>Vista general</h1>
          <p>Una mirada a lo que pasa en tu hospital.</p>
        </div>
        <span className="date-label">
          <Icon name="calendar" size={17} />
          {formatLongDate(new Date())}
        </span>
      </div>
      <WelcomeSection displayName={me.displayName} canAssign={canAssign} />
      {error && (
        <div className="error-notice" role="alert">
          <Icon name="info" />
          <span>No pudimos actualizar el resumen. {error}</span>
          <button onClick={() => void reload()}>Reintentar</button>
        </div>
      )}
      <StatsGrid occupancy={overview && occupancy} patients={overview?.patients} loading={loading} />
      <div className="dashboard-columns">
        <OccupancyPanel beds={beds} occupancy={occupancy} loaded={!!overview} loading={loading} />
        <QuickAccess canEditBeds={can(me, 'BED_WRITE')} canAssign={canAssign} />
      </div>
    </div>
  )
}
