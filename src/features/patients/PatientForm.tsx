import { CButton, CForm, CFormInput, CFormLabel } from '@coreui/react'
import type { ComponentProps, FormEvent } from 'react'
import { clinicalLists, vitalSignLabels } from '../../shared/utils/clinical'
import type { Patient, PatientInput } from '../../types'

/** Nombre de cada lista clínica en el formulario, con su texto de ejemplo. */
const listFields: Record<(typeof clinicalLists)[number]['key'], { name: string; placeholder: string }> = {
  baseConditions: { name: 'conditions', placeholder: 'Patología; otra patología' },
  dailyEvolution: { name: 'evolution', placeholder: 'Observación; otra observación' },
  currentTreatment: { name: 'treatment', placeholder: 'Tratamiento; otro tratamiento' },
  indications: { name: 'indications', placeholder: 'Indicación; otra indicación' },
  positiveStudies: { name: 'studies', placeholder: 'Estudio; otro estudio' },
}

const vitalSignPlaceholders: Record<string, string> = {
  heartRate: 'Ej. 78 lpm',
  bloodPressure: 'Ej. 120/80 mmHg',
  temperature: 'Ej. 36.5 °C',
  oxygenSaturation: 'Ej. 98 %',
  respiratoryRate: 'Ej. 16 rpm',
}

type PatientFormProps = {
  /** El paciente que se está editando; sin él, el formulario crea uno nuevo. */
  editing?: Patient
  saving: boolean
  onSave: (input: PatientInput, onSaved: () => void) => void
  onCancel: () => void
}

export function PatientForm({ editing, saving, onSave, onCancel }: PatientFormProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (name: string) => String(data.get(name) ?? '')
    // Cada lista se escribe en un solo campo, con sus elementos separados por punto y coma.
    const list = (name: string) =>
      text(name)
        .split(';')
        .map(value => value.trim())
        .filter(Boolean)
    onSave(
      {
        fictionalDocument: text('document'),
        givenName: text('givenName'),
        familyName: text('familyName'),
        birthDate: text('birthDate'),
        sex: text('sex'),
        admissionReason: text('reason'),
        baseConditions: list(listFields.baseConditions.name),
        vitalSigns: Object.fromEntries(Object.keys(vitalSignLabels).map(key => [key, text(key)])),
        dailyEvolution: list(listFields.dailyEvolution.name),
        currentTreatment: list(listFields.currentTreatment.name),
        indications: list(listFields.indications.name),
        positiveStudies: list(listFields.positiveStudies.name),
        version: editing?.version,
      },
      () => form.reset(),
    )
  }

  return (
    <>
      <h2 className="form-section-heading">
        {editing ? `Editar a ${editing.givenName} ${editing.familyName}` : 'Registrar un paciente'}
        <span>Los campos de identificación y motivo son obligatorios.</span>
      </h2>
      <CForm key={editing?.id ?? 'new'} className="row g-2 mb-4" onSubmit={submit}>
        <div className="form-subheading">01 / Identificación</div>
        <PatientField
          label="Documento"
          name="document"
          placeholder="Número de documento"
          required
          defaultValue={editing?.fictionalDocument}
        />
        <PatientField
          label="Nombre"
          name="givenName"
          placeholder="Nombre del paciente"
          required
          defaultValue={editing?.givenName}
        />
        <PatientField
          label="Apellido"
          name="familyName"
          placeholder="Apellido del paciente"
          required
          defaultValue={editing?.familyName}
        />
        <PatientField
          label="Fecha de nacimiento"
          name="birthDate"
          type="date"
          required
          defaultValue={editing?.birthDate}
        />
        <PatientField label="Sexo" name="sex" placeholder="Sexo" required defaultValue={editing?.sex} />
        <PatientField
          label="Motivo de ingreso"
          name="reason"
          placeholder="Motivo de ingreso"
          required
          defaultValue={editing?.admissionReason}
        />
        <div className="form-subheading">
          02 / Historia clínica <span className="field-hint">Separá cada elemento con punto y coma (;).</span>
        </div>
        {clinicalLists.map(({ key, label }) => (
          <PatientField
            key={key}
            label={label}
            name={listFields[key].name}
            placeholder={listFields[key].placeholder}
            defaultValue={editing?.[key]?.join('; ')}
          />
        ))}
        <div className="form-subheading">03 / Signos vitales</div>
        {Object.entries(vitalSignLabels).map(([key, label]) => (
          <PatientField
            key={key}
            label={label}
            name={key}
            placeholder={vitalSignPlaceholders[key]}
            defaultValue={editing?.vitalSigns[key]}
          />
        ))}
        <div className="col-12 form-actions">
          <CButton color="primary" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear paciente'}
          </CButton>
          {editing && (
            <CButton className="ms-2" color="secondary" type="button" onClick={onCancel}>
              Cancelar
            </CButton>
          )}
        </div>
      </CForm>
    </>
  )
}

function PatientField({ label, ...props }: ComponentProps<typeof CFormInput> & { label: string }) {
  return (
    <div className="col-md-4">
      <CFormLabel htmlFor={`patient-${props.name}`}>{label}</CFormLabel>
      <CFormInput id={`patient-${props.name}`} {...props} />
    </div>
  )
}
