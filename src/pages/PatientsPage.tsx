import { CForm, CFormInput, CFormLabel, CFormTextarea, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { CrudFormActions, CrudView, type CrudMode } from '../components/CrudView'
import { RowActionsMenu } from '../components/RowActionsMenu'
import { useApi } from '../services/api'
import type { Me, Page, Patient } from '../types'
import { isRoot } from '../authorization'

const clinicalLists = [
  { name: 'conditions', label: 'Patologías de base', field: 'baseConditions' },
  { name: 'evolution', label: 'Evolución diaria', field: 'dailyEvolution' },
  { name: 'treatment', label: 'Tratamiento actual', field: 'currentTreatment' },
  { name: 'indications', label: 'Indicaciones', field: 'indications' },
  { name: 'studies', label: 'Estudios positivos', field: 'positiveStudies' },
] as const

const vitalFields = [
  { name: 'heartRate', label: 'Frecuencia cardíaca' },
  { name: 'bloodPressure', label: 'Presión arterial' },
  { name: 'temperature', label: 'Temperatura' },
  { name: 'oxygenSaturation', label: 'Saturación de oxígeno' },
  { name: 'respiratoryRate', label: 'Frecuencia respiratoria' },
] as const

export function PatientsPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const root = isRoot(me)
  const { request } = useApi()
  const [patients, setPatients] = useState<Patient[]>([])
  const [error, setError] = useState('')
  const [mode, setMode] = useState<CrudMode>('list')
  const [editing, setEditing] = useState<Patient>()
  const [busy, setBusy] = useState(false)
  const load = useCallback(() => request<Page<Patient>>('/patients?size=100').then(page => setPatients(page.content)).catch(failure => setError(String(failure.message))), [request])
  useEffect(() => { void load() }, [load])

  function openCreate() { setEditing(undefined); setError(''); setMode('create') }
  function openEdit(patient: Patient) { setEditing(patient); setError(''); setMode('edit') }
  function backToList() { setEditing(undefined); setError(''); setMode('list') }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const list = (name: string) => String(data.get(name) ?? '').split(';').map(value => value.trim()).filter(Boolean)
    const vitalSigns = Object.fromEntries(vitalFields.map(field => [field.name, String(data.get(field.name) ?? '')]))
    setError('')
    setBusy(true)
    try {
      await request(editing ? `/patients/${editing.id}` : '/patients', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({
        fictionalDocument: data.get('document'), givenName: data.get('givenName'), familyName: data.get('familyName'),
        birthDate: data.get('birthDate'), sex: data.get('sex'), admissionReason: data.get('reason'),
        baseConditions: list('conditions'), vitalSigns, dailyEvolution: list('evolution'),
        currentTreatment: list('treatment'), indications: list('indications'), positiveStudies: list('studies'),
        version: editing?.version,
      }) })
      await load()
      setEditing(undefined)
      setMode('list')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar el paciente') }
    finally { setBusy(false) }
  }

  async function deletePatient(patient: Patient) {
    if (!confirm(`¿Eliminar a ${patient.givenName} ${patient.familyName}? Dejará de aparecer en el panel.`)) return
    try {
      setError('')
      await request<void>(`/patients/${patient.id}?version=${patient.version}`, { method: 'DELETE' })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible eliminar el paciente') }
  }

  return <CrudView title="Pacientes" singular="paciente" mode={mode} onCreate={openCreate} onBack={backToList} description={mode === 'list' ? 'Consultá y administrá los datos clínicos.' : undefined} error={error}>
    {mode === 'list' ? <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Acciones</CTableHeaderCell><CTableHeaderCell>Documento</CTableHeaderCell><CTableHeaderCell>Paciente</CTableHeaderCell><CTableHeaderCell>Motivo</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{patients.map(patient => <CTableRow key={patient.id}><CTableDataCell><RowActionsMenu itemLabel={`paciente ${patient.givenName} ${patient.familyName}`} actions={[
      { label: 'Editar', onClick: () => openEdit(patient) },
      ...(root ? [{ label: 'Eliminar', onClick: () => void deletePatient(patient), tone: 'danger' as const }] : []),
    ]} /></CTableDataCell><CTableDataCell>{patient.fictionalDocument}</CTableDataCell><CTableDataCell>{patient.givenName} {patient.familyName}</CTableDataCell><CTableDataCell>{patient.admissionReason}</CTableDataCell></CTableRow>)}</CTableBody></CTable>
      : <CForm key={editing?.id ?? 'new'} className="crud-form" onSubmit={event => void save(event)}>
        <section className="crud-form-section"><div className="crud-form-intro"><h2>Datos personales</h2><p>Completá la información de identificación del paciente.</p></div><div className="crud-field-grid">
          <div><CFormLabel htmlFor="patient-document">Documento</CFormLabel><CFormInput id="patient-document" name="document" required maxLength={40} defaultValue={editing?.fictionalDocument} /></div>
          <div><CFormLabel htmlFor="patient-given-name">Nombre</CFormLabel><CFormInput id="patient-given-name" name="givenName" required maxLength={100} defaultValue={editing?.givenName} /></div>
          <div><CFormLabel htmlFor="patient-family-name">Apellido</CFormLabel><CFormInput id="patient-family-name" name="familyName" required maxLength={100} defaultValue={editing?.familyName} /></div>
          <div><CFormLabel htmlFor="patient-birth-date">Fecha de nacimiento</CFormLabel><CFormInput id="patient-birth-date" name="birthDate" type="date" required max={new Date().toISOString().slice(0, 10)} defaultValue={editing?.birthDate} /></div>
          <div><CFormLabel htmlFor="patient-sex">Sexo</CFormLabel><CFormInput id="patient-sex" name="sex" required maxLength={30} defaultValue={editing?.sex} /></div>
          <div className="crud-field-wide"><CFormLabel htmlFor="patient-reason">Motivo de ingreso</CFormLabel><CFormTextarea id="patient-reason" name="reason" required maxLength={2000} rows={3} defaultValue={editing?.admissionReason} /></div>
        </div></section>
        <section className="crud-form-section"><div className="crud-form-intro"><h2>Signos vitales</h2></div><div className="crud-field-grid">{vitalFields.map(field => <div key={field.name}><CFormLabel htmlFor={`patient-${field.name}`}>{field.label}</CFormLabel><CFormInput id={`patient-${field.name}`} name={field.name} defaultValue={editing?.vitalSigns?.[field.name]} /></div>)}</div></section>
        <section className="crud-form-section"><div className="crud-form-intro"><h2>Información clínica</h2><p>Separá los elementos de cada campo con punto y coma (;).</p></div><div className="crud-field-grid">{clinicalLists.map(field => <div key={field.name} className="crud-field-wide"><CFormLabel htmlFor={`patient-${field.name}`}>{field.label}</CFormLabel><CFormTextarea id={`patient-${field.name}`} name={field.name} rows={2} defaultValue={editing?.[field.field]?.join('; ')} /></div>)}</div></section>
        <CrudFormActions mode={mode} busy={busy} onCancel={backToList} />
      </CForm>}
  </CrudView>
}
