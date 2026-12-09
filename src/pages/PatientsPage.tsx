import { CButton, CCard, CCardBody, CForm, CFormInput, CFormLabel, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { ComponentProps, FormEvent, useCallback, useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useApi } from '../api/client'
import type { Me, Page, Patient } from '../types'
import { can } from '../auth/authorization'
import { EmptyState } from '../shared/components/EmptyState'
import { PageHeader } from '../shared/components/PageHeader'
import { Icon } from '../shared/components/Icon'

function PatientField({ label, ...props }: ComponentProps<typeof CFormInput> & { label: string }) {
  return <div className="col-md-4"><CFormLabel htmlFor={`patient-${props.name}`}>{label}</CFormLabel><CFormInput id={`patient-${props.name}`} {...props} /></div>
}

export function PatientsPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const writes = can(me, 'PATIENT_WRITE')
  const { request } = useApi()
  const [patients, setPatients] = useState<Patient[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Patient>()
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const page = await request<Page<Patient>>('/patients?size=100'); setPatients(page.content) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar los pacientes') }
    finally { setLoading(false) }
  }, [request])
  useEffect(() => { void load() }, [load])
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const d = new FormData(form)
    const list = (name: string) => String(d.get(name) ?? '').split(';').map(value => value.trim()).filter(Boolean)
    const payload = { fictionalDocument: d.get('document'), givenName: d.get('givenName'), familyName: d.get('familyName'), birthDate: d.get('birthDate'), sex: d.get('sex'), admissionReason: d.get('reason'), baseConditions: list('conditions'), vitalSigns: { heartRate: d.get('heartRate'), bloodPressure: d.get('bloodPressure'), temperature: d.get('temperature'), oxygenSaturation: d.get('oxygenSaturation'), respiratoryRate: d.get('respiratoryRate') }, dailyEvolution: list('evolution'), currentTreatment: list('treatment'), indications: list('indications'), positiveStudies: list('studies'), version: editing?.version }
    setError(''); setSaving(true)
    try {
      await request(editing ? `/patients/${editing.id}` : '/patients', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(payload) })
      form.reset(); setEditing(undefined); await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar el paciente') }
    finally { setSaving(false) }
  }
  const filtered = patients.filter(patient => `${patient.givenName} ${patient.familyName} ${patient.fictionalDocument}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')))
  return <><PageHeader icon="patients" title="Pacientes" description="Información clínica organizada para un mejor seguimiento." />
    <CCard><CCardBody>{error && <p className="text-danger" role="alert">{error}</p>}{writes && <><h2 className="form-section-heading">{editing ? `Editar a ${editing.givenName} ${editing.familyName}` : 'Registrar un paciente'}<span>Los campos de identificación y motivo son obligatorios.</span></h2>
      <CForm key={editing?.id ?? 'new'} className="row g-2 mb-4" onSubmit={e => void create(e)}>
        <div className="form-subheading">01 / Identificación</div>
        <PatientField label="Documento" name="document" placeholder="Número de documento" required defaultValue={editing?.fictionalDocument} />
        <PatientField label="Nombre" name="givenName" placeholder="Nombre del paciente" required defaultValue={editing?.givenName} />
        <PatientField label="Apellido" name="familyName" placeholder="Apellido del paciente" required defaultValue={editing?.familyName} />
        <PatientField label="Fecha de nacimiento" name="birthDate" type="date" required defaultValue={editing?.birthDate} />
        <PatientField label="Sexo" name="sex" placeholder="Sexo" required defaultValue={editing?.sex} />
        <PatientField label="Motivo de ingreso" name="reason" placeholder="Motivo de ingreso" required defaultValue={editing?.admissionReason} />
        <div className="form-subheading">02 / Historia clínica <span className="field-hint">Separá cada elemento con punto y coma (;).</span></div>
        <PatientField label="Patologías de base" name="conditions" placeholder="Patología; otra patología" defaultValue={editing?.baseConditions.join('; ')} />
        <PatientField label="Evolución diaria" name="evolution" placeholder="Observación; otra observación" defaultValue={editing?.dailyEvolution.join('; ')} />
        <PatientField label="Tratamiento actual" name="treatment" placeholder="Tratamiento; otro tratamiento" defaultValue={editing?.currentTreatment.join('; ')} />
        <PatientField label="Indicaciones" name="indications" placeholder="Indicación; otra indicación" defaultValue={editing?.indications.join('; ')} />
        <PatientField label="Estudios positivos" name="studies" placeholder="Estudio; otro estudio" defaultValue={editing?.positiveStudies?.join('; ')} />
        <div className="form-subheading">03 / Signos vitales</div>
        <PatientField label="Frecuencia cardíaca" name="heartRate" placeholder="Ej. 78 lpm" defaultValue={editing?.vitalSigns.heartRate} />
        <PatientField label="Presión arterial" name="bloodPressure" placeholder="Ej. 120/80 mmHg" defaultValue={editing?.vitalSigns.bloodPressure} />
        <PatientField label="Temperatura" name="temperature" placeholder="Ej. 36.5 °C" defaultValue={editing?.vitalSigns.temperature} />
        <PatientField label="Saturación de oxígeno" name="oxygenSaturation" placeholder="Ej. 98 %" defaultValue={editing?.vitalSigns.oxygenSaturation} />
        <PatientField label="Frecuencia respiratoria" name="respiratoryRate" placeholder="Ej. 16 rpm" defaultValue={editing?.vitalSigns.respiratoryRate} />
        <div className="col-12 form-actions"><CButton color="primary" type="submit" disabled={saving}>{saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear paciente'}</CButton>{editing && <CButton className="ms-2" color="secondary" type="button" onClick={() => setEditing(undefined)}>Cancelar</CButton>}</div>
      </CForm></>}
      <div className="table-toolbar"><div><h2>Pacientes registrados <span className="count-badge">{patients.length}</span></h2><p>{writes ? 'Consultá y actualizá sus datos' : 'Consultá su ficha y registrá los cuidados'}</p></div><div className="search-field"><Icon name="search" size={16} /><CFormInput aria-label="Buscar pacientes" placeholder="Buscar por nombre o documento" value={search} onChange={event => setSearch(event.target.value)} /></div></div>
      {loading ? <EmptyState loading text="" /> : error && !patients.length ? <EmptyState text="No pudimos cargar los pacientes" /> : !filtered.length ? <EmptyState text={search ? 'No encontramos pacientes con esa búsqueda' : 'Todavía no hay pacientes registrados'} /> : <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Documento</CTableHeaderCell><CTableHeaderCell>Paciente</CTableHeaderCell><CTableHeaderCell>Motivo de ingreso</CTableHeaderCell><CTableHeaderCell>Acción</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{filtered.map(p => <CTableRow key={p.id}><CTableDataCell>{p.fictionalDocument}</CTableDataCell><CTableDataCell>{p.givenName} {p.familyName}</CTableDataCell><CTableDataCell>{p.admissionReason}</CTableDataCell><CTableDataCell><Link className="btn btn-sm btn-primary me-2" to={`/patients/${p.id}/record`}>{writes ? 'Historia y archivos' : 'Ficha y cuidados'}</Link>{writes && <CButton size="sm" color="primary" variant="outline" onClick={() => { setEditing(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Editar paciente</CButton>}</CTableDataCell></CTableRow>)}</CTableBody></CTable>}
    </CCardBody></CCard></>
}
