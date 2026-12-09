import { CButton, CFormInput, CFormLabel } from '@coreui/react'
import type { FormEvent } from 'react'
import { vitalSignLabels } from '../../shared/utils/clinical'
import type { ClinicalHistory, VitalSigns } from '../../types'

type VitalSignsEditorProps = {
  record: ClinicalHistory
  disabled: boolean
  saving: boolean
  onSave: (values: VitalSigns) => void
}

export function VitalSignsEditor({ record, disabled, saving, onSave }: VitalSignsEditorProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSave(Object.fromEntries(Object.keys(vitalSignLabels).map(key => [key, String(data.get(key) ?? '')])))
  }

  return (
    <details className="vital-signs-editor">
      <summary>Actualizar signos vitales</summary>
      {/* La versión como key vuelve a cargar los valores del formulario cada vez que la ficha cambia. */}
      <form key={record.version} className="record-form" onSubmit={submit}>
        {Object.entries(vitalSignLabels).map(([key, label]) => (
          <div key={key}>
            <CFormLabel htmlFor={`vital-${key}`}>{label}</CFormLabel>
            <CFormInput id={`vital-${key}`} name={key} maxLength={40} defaultValue={record.vitalSigns[key]} />
          </div>
        ))}
        <CButton color="primary" type="submit" disabled={disabled}>
          {saving ? 'Guardando…' : 'Guardar signos vitales'}
        </CButton>
      </form>
    </details>
  )
}
