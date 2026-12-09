import { CButton, CForm, CFormLabel, CFormSelect } from '@coreui/react'
import type { FormEvent } from 'react'
import { fullName } from '../../shared/utils/format'
import type { Bed, Patient } from '../../types'

type AssignmentFormProps = {
  availableBeds: Bed[]
  availablePatients: Patient[]
  disabled: boolean
  saving: boolean
  onAssign: (bedId: string, patientId: string) => void
}

export function AssignmentForm({ availableBeds, availablePatients, disabled, saving, onAssign }: AssignmentFormProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onAssign(String(data.get('bedId')), String(data.get('patientId')))
  }

  return (
    <>
      <h2 className="form-section-heading">
        Nueva asignación<span>Elegí una cama y el paciente que la ocupará.</span>
      </h2>
      <CForm className="row g-2 mb-4" onSubmit={submit}>
        <div className="col">
          <CFormLabel htmlFor="assignment-bed">Cama disponible</CFormLabel>
          <CFormSelect id="assignment-bed" name="bedId" required defaultValue="" disabled={disabled}>
            <option value="" disabled>
              Seleccioná una cama
            </option>
            {availableBeds.map(bed => (
              <option key={bed.id} value={bed.id}>
                {bed.visibleCode} · {bed.sector} / {bed.room}
              </option>
            ))}
          </CFormSelect>
        </div>
        <div className="col">
          <CFormLabel htmlFor="assignment-patient">Paciente</CFormLabel>
          <CFormSelect id="assignment-patient" name="patientId" required defaultValue="" disabled={disabled}>
            <option value="" disabled>
              Seleccioná un paciente
            </option>
            {availablePatients.map(patient => (
              <option key={patient.id} value={patient.id}>
                {fullName(patient)}
              </option>
            ))}
          </CFormSelect>
        </div>
        <div className="col-auto">
          <CButton
            color="primary"
            type="submit"
            disabled={disabled || !availableBeds.length || !availablePatients.length}
          >
            {saving ? 'Guardando…' : 'Asignar cama'}
          </CButton>
        </div>
      </CForm>
    </>
  )
}
