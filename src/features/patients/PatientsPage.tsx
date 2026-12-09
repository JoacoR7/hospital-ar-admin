import { CCard, CCardBody } from '@coreui/react'
import { useState } from 'react'
import { can } from '../../auth/authorization'
import { useMe } from '../../auth/useMe'
import { EmptyState } from '../../shared/components/EmptyState'
import { PageHeader } from '../../shared/components/PageHeader'
import { TableToolbar } from '../../shared/components/TableToolbar'
import { matchesSearch } from '../../shared/utils/search'
import type { Patient, PatientInput } from '../../types'
import { PatientForm } from './PatientForm'
import { PatientTable } from './PatientTable'
import { usePatients } from './usePatients'

export function PatientsPage() {
  const canEdit = can(useMe(), 'PATIENT_WRITE')
  const { patients, error, loading, saving, save } = usePatients()
  const [editing, setEditing] = useState<Patient>()
  const [search, setSearch] = useState('')
  const filtered = patients.filter(patient =>
    matchesSearch(`${patient.givenName} ${patient.familyName} ${patient.fictionalDocument}`, search),
  )

  function savePatient(input: PatientInput, resetForm: () => void) {
    void save(input, editing?.id, () => {
      resetForm()
      setEditing(undefined)
    })
  }

  function edit(patient: Patient) {
    setEditing(patient)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <PageHeader
        icon="patients"
        title="Pacientes"
        description="Información clínica organizada para un mejor seguimiento."
      />
      <CCard>
        <CCardBody>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          {canEdit && (
            <PatientForm
              editing={editing}
              saving={saving}
              onSave={savePatient}
              onCancel={() => setEditing(undefined)}
            />
          )}
          <TableToolbar
            title="Pacientes registrados"
            count={patients.length}
            description={canEdit ? 'Consultá y actualizá sus datos' : 'Consultá su ficha y registrá los cuidados'}
            search={{
              label: 'Buscar pacientes',
              placeholder: 'Buscar por nombre o documento',
              value: search,
              onChange: setSearch,
            }}
          />
          {loading ? (
            <EmptyState loading text="" />
          ) : error && !patients.length ? (
            <EmptyState text="No pudimos cargar los pacientes" />
          ) : !filtered.length ? (
            <EmptyState
              text={search ? 'No encontramos pacientes con esa búsqueda' : 'Todavía no hay pacientes registrados'}
            />
          ) : (
            <PatientTable patients={filtered} canEdit={canEdit} onEdit={edit} />
          )}
        </CCardBody>
      </CCard>
    </>
  )
}
