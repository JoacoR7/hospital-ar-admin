import { CButton, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { Link } from 'react-router-dom'
import { fullName } from '../../shared/utils/format'
import type { Patient } from '../../types'

type PatientTableProps = {
  patients: Patient[]
  /** Muestra la edición de datos; sin ella, sólo el acceso a la ficha. */
  canEdit: boolean
  onEdit: (patient: Patient) => void
}

export function PatientTable({ patients, canEdit, onEdit }: PatientTableProps) {
  return (
    <CTable striped responsive>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell>Documento</CTableHeaderCell>
          <CTableHeaderCell>Paciente</CTableHeaderCell>
          <CTableHeaderCell>Motivo de ingreso</CTableHeaderCell>
          <CTableHeaderCell>Acción</CTableHeaderCell>
        </CTableRow>
      </CTableHead>
      <CTableBody>
        {patients.map(patient => (
          <CTableRow key={patient.id}>
            <CTableDataCell>{patient.fictionalDocument}</CTableDataCell>
            <CTableDataCell>{fullName(patient)}</CTableDataCell>
            <CTableDataCell>{patient.admissionReason}</CTableDataCell>
            <CTableDataCell>
              <Link className="btn btn-sm btn-primary me-2" to={`/patients/${patient.id}/record`}>
                {canEdit ? 'Historia y archivos' : 'Ficha y cuidados'}
              </Link>
              {canEdit && (
                <CButton size="sm" color="primary" variant="outline" onClick={() => onEdit(patient)}>
                  Editar paciente
                </CButton>
              )}
            </CTableDataCell>
          </CTableRow>
        ))}
      </CTableBody>
    </CTable>
  )
}
