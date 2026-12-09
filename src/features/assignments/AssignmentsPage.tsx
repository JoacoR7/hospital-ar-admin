import { CCard, CCardBody } from '@coreui/react'
import { EmptyState } from '../../shared/components/EmptyState'
import { PageHeader } from '../../shared/components/PageHeader'
import { TableToolbar } from '../../shared/components/TableToolbar'
import type { Assignment } from '../../types'
import { AssignmentForm } from './AssignmentForm'
import { AssignmentTable } from './AssignmentTable'
import { useAssignments } from './useAssignments'

export function AssignmentsPage() {
  const { beds, patients, assignments, availableBeds, availablePatients, error, loading, saving, assign, end } =
    useAssignments()

  function endStay(assignment: Assignment) {
    if (confirm('¿Finalizar esta asignación?')) void end(assignment)
  }

  return (
    <>
      <PageHeader
        icon="link"
        title="Asignaciones"
        description="Conectá a cada paciente con una cama disponible y gestioná su estadía."
      />
      <CCard>
        <CCardBody>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          <AssignmentForm
            availableBeds={availableBeds}
            availablePatients={availablePatients}
            disabled={loading || saving}
            saving={saving}
            onAssign={(bedId, patientId) => void assign(bedId, patientId)}
          />
          {!loading && !error && (!availableBeds.length || !availablePatients.length) && (
            <p className="inline-notice">
              {!availableBeds.length
                ? 'No hay camas disponibles para una nueva asignación.'
                : 'Todos los pacientes registrados ya tienen una cama asignada.'}
            </p>
          )}
          <TableToolbar
            title="Asignaciones activas"
            count={assignments.length}
            description="Pacientes con una cama asignada actualmente"
          />
          {loading ? (
            <EmptyState loading text="" />
          ) : error && !assignments.length ? (
            <EmptyState text="No pudimos cargar las asignaciones" />
          ) : !assignments.length ? (
            <EmptyState text="Todavía no hay asignaciones activas" />
          ) : (
            <AssignmentTable
              assignments={assignments}
              beds={beds}
              patients={patients}
              saving={saving}
              onEnd={endStay}
            />
          )}
        </CCardBody>
      </CCard>
    </>
  )
}
