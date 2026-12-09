import { CButton, CCard, CCardBody } from '@coreui/react'
import { EmptyState } from '../../shared/components/EmptyState'
import { PageHeader } from '../../shared/components/PageHeader'
import { TableToolbar } from '../../shared/components/TableToolbar'
import { AuditTable } from './AuditTable'
import { useAuditEvents } from './useAuditEvents'

export function AuditPage() {
  const { events, error, loading, reload } = useAuditEvents()
  return (
    <>
      <PageHeader
        icon="audit"
        title="Auditoría"
        description="Consultá la trazabilidad de las acciones realizadas en la plataforma."
      >
        <CButton color="primary" variant="outline" disabled={loading} onClick={() => void reload()}>
          {loading ? 'Actualizando…' : 'Actualizar registros'}
        </CButton>
      </PageHeader>
      <CCard>
        <CCardBody>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          <TableToolbar
            title="Registro de actividad"
            count={events.length}
            description="Últimos eventos y resultados registrados"
          />
          {loading ? (
            <EmptyState loading text="" />
          ) : error && !events.length ? (
            <EmptyState text="No pudimos cargar los eventos" />
          ) : !events.length ? (
            <EmptyState text="Todavía no hay eventos registrados" />
          ) : (
            <AuditTable events={events} />
          )}
        </CCardBody>
      </CCard>
    </>
  )
}
