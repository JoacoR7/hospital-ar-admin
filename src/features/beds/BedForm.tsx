import { CButton, CForm, CFormInput, CFormLabel, CFormSelect } from '@coreui/react'
import type { FormEvent } from 'react'
import type { Bed, BedInput, BedStatus } from '../../types'

type BedFormProps = {
  /** La cama que se está editando; sin ella, el formulario crea una nueva. */
  editing?: Bed
  saving: boolean
  onSave: (input: BedInput, onSaved: () => void) => void
  onCancel: () => void
}

export function BedForm({ editing, saving, onSave, onCancel }: BedFormProps) {
  // El estado de una cama ocupada sólo cambia al finalizar su asignación.
  const occupied = editing?.status === 'OCCUPIED'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    onSave(
      {
        visibleCode: String(data.get('code')),
        sector: String(data.get('sector')),
        room: String(data.get('room')),
        status: occupied ? 'OCCUPIED' : (String(data.get('status')) as BedStatus),
        version: editing?.version,
      },
      () => form.reset(),
    )
  }

  return (
    <>
      <h2 className="form-section-heading">
        {editing ? `Editar cama ${editing.visibleCode}` : 'Registrar una cama'}
        <span>Completá los datos de ubicación y disponibilidad.</span>
      </h2>
      <CForm key={editing?.id ?? 'new'} className="row g-2 mb-4" onSubmit={submit}>
        <BedField
          id="bed-code"
          name="code"
          label="Código de cama"
          placeholder="Ej. BED-23"
          defaultValue={editing?.visibleCode}
        />
        <BedField
          id="bed-sector"
          name="sector"
          label="Sector"
          placeholder="Ej. Clínica médica"
          defaultValue={editing?.sector}
        />
        <BedField id="bed-room" name="room" label="Habitación" placeholder="Ej. 203" defaultValue={editing?.room} />
        <div className="col">
          <CFormLabel htmlFor="bed-status">Estado</CFormLabel>
          <CFormSelect id="bed-status" name="status" disabled={occupied} defaultValue={editing?.status ?? 'AVAILABLE'}>
            {occupied && <option value="OCCUPIED">Ocupada</option>}
            <option value="AVAILABLE">Disponible</option>
            <option value="OUT_OF_SERVICE">Fuera de servicio</option>
            <option value="DISABLED">Deshabilitada</option>
          </CFormSelect>
        </div>
        <div className="col-auto align-self-end">
          <CButton color="primary" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear cama'}
          </CButton>
          {editing && (
            <CButton type="button" color="secondary" className="ms-2" onClick={onCancel}>
              Cancelar
            </CButton>
          )}
        </div>
      </CForm>
    </>
  )
}

type BedFieldProps = { id: string; name: string; label: string; placeholder: string; defaultValue?: string }

function BedField({ id, name, label, placeholder, defaultValue }: BedFieldProps) {
  return (
    <div className="col">
      <CFormLabel htmlFor={id}>{label}</CFormLabel>
      <CFormInput id={id} name={name} placeholder={placeholder} required defaultValue={defaultValue} />
    </div>
  )
}
