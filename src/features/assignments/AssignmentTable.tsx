import { CButton, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { formatDateTime, fullName } from '../../shared/utils/format'
import type { Assignment, Bed, Patient } from '../../types'

type AssignmentTableProps = {
  assignments: Assignment[]
  beds: Bed[]
  patients: Patient[]
  saving: boolean
  onEnd: (assignment: Assignment) => void
}

export function AssignmentTable({ assignments, beds, patients, saving, onEnd }: AssignmentTableProps) {
  return (
    <CTable striped responsive>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell>Cama</CTableHeaderCell>
          <CTableHeaderCell>Paciente</CTableHeaderCell>
          <CTableHeaderCell>Fecha de ingreso</CTableHeaderCell>
          <CTableHeaderCell>Acción</CTableHeaderCell>
        </CTableRow>
      </CTableHead>
      <CTableBody>
        {assignments.map(assignment => {
          const bed = beds.find(value => value.id === assignment.bedId)
          const patient = patients.find(value => value.id === assignment.patientId)
          return (
            <CTableRow key={assignment.id}>
              <CTableDataCell>{bed?.visibleCode ?? 'Cama no disponible'}</CTableDataCell>
              <CTableDataCell>{patient ? fullName(patient) : 'Paciente no disponible'}</CTableDataCell>
              <CTableDataCell>{formatDateTime(assignment.startedAt)}</CTableDataCell>
              <CTableDataCell>
                <CButton size="sm" color="danger" variant="outline" disabled={saving} onClick={() => onEnd(assignment)}>
                  Finalizar estadía
                </CButton>
              </CTableDataCell>
            </CTableRow>
          )
        })}
      </CTableBody>
    </CTable>
  )
}
