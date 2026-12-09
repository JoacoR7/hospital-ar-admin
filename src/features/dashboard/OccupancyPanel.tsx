import { Link } from 'react-router-dom'
import { EmptyState } from '../../shared/components/EmptyState'
import { Icon } from '../../shared/components/Icon'
import { StatusBadge } from '../../shared/components/StatusBadge'
import type { Bed } from '../../types'
import type { Occupancy } from './occupancy'

type OccupancyPanelProps = { beds: Bed[]; occupancy: Occupancy; loaded: boolean; loading: boolean }

/** Porcentaje de ocupación, barra por estado y las primeras camas. */
export function OccupancyPanel({ beds, occupancy, loaded, loading }: OccupancyPanelProps) {
  const { total, available, occupied, other, percent } = occupancy
  const width = (count: number) => ({ width: `${(count / total) * 100}%` })
  return (
    <section className="panel occupancy-panel">
      <div className="panel-heading">
        <div>
          <h2>Disponibilidad de camas</h2>
          <p>Distribución actual del hospital</p>
        </div>
        <Link to="/beds" className="text-link">
          Ver camas <Icon name="arrow" size={15} />
        </Link>
      </div>
      {loading ? (
        <EmptyState loading text="" />
      ) : !loaded ? (
        <EmptyState text="Resumen no disponible" />
      ) : (
        <>
          <div className="occupancy-summary">
            <div>
              <strong>
                {percent}
                <span>%</span>
              </strong>
              <p>de ocupación total</p>
            </div>
            <span className="occupancy-total">
              {occupied} de {total} camas
            </span>
          </div>
          <div
            className="occupancy-bar"
            role="img"
            aria-label={`${available} disponibles, ${occupied} ocupadas, ${other} no disponibles`}
          >
            {total ? (
              <>
                <span style={width(available)} className="bar-available" />
                <span style={width(occupied)} className="bar-occupied" />
                <span style={width(other)} className="bar-other" />
              </>
            ) : null}
          </div>
          <div className="occupancy-legend">
            <span>
              <i className="bar-available" />
              Disponibles <strong>{available}</strong>
            </span>
            <span>
              <i className="bar-occupied" />
              Ocupadas <strong>{occupied}</strong>
            </span>
            <span>
              <i className="bar-other" />
              Otras <strong>{other}</strong>
            </span>
          </div>
          <div className="bed-preview">
            {beds.length ? (
              beds.slice(0, 3).map(bed => (
                <div className="bed-preview-row" key={bed.id}>
                  <span className="bed-mini-icon">
                    <Icon name="bed" size={19} />
                  </span>
                  <div>
                    <strong>{bed.visibleCode}</strong>
                    <span>
                      {bed.sector} · Hab. {bed.room}
                    </span>
                  </div>
                  <StatusBadge status={bed.status} />
                </div>
              ))
            ) : (
              <EmptyState text="Todavía no hay camas registradas" />
            )}
          </div>
        </>
      )}
    </section>
  )
}
