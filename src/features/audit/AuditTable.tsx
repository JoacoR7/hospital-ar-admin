import { CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { formatDateTime } from '../../shared/utils/format'
import type { AuditEvent } from '../../types'

const columns = ['Fecha y hora', 'Usuario', 'Acción', 'Entidad', 'Resultado', 'Correlación']

export function AuditTable({ events }: { events: AuditEvent[] }) {
  return (
    <CTable striped responsive>
      <CTableHead>
        <CTableRow>
          {columns.map(column => (
            <CTableHeaderCell key={column}>{column}</CTableHeaderCell>
          ))}
        </CTableRow>
      </CTableHead>
      <CTableBody>
        {events.map(event => (
          <CTableRow key={event.id}>
            <CTableDataCell>{formatDateTime(event.occurredAt)}</CTableDataCell>
            <CTableDataCell>{event.actorUsername}</CTableDataCell>
            <CTableDataCell>{event.action}</CTableDataCell>
            <CTableDataCell>{event.entityType}</CTableDataCell>
            <CTableDataCell>
              <span className="audit-outcome">{event.outcome}</span>
            </CTableDataCell>
            <CTableDataCell>
              <code>{event.correlationId}</code>
            </CTableDataCell>
          </CTableRow>
        ))}
      </CTableBody>
    </CTable>
  )
}
