import { CButton, CCard, CCardBody, CForm, CFormInput, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useApi } from '../services/api'
import type { Page, Patient } from '../types'

export function PatientsPage() {
  const { request } = useApi(); const [patients, setPatients] = useState<Patient[]>([]); const [error, setError] = useState('')
  const [editing, setEditing] = useState<Patient>()
  const load = useCallback(() => request<Page<Patient>>('/patients?size=100').then(p => setPatients(p.content)).catch(e => setError(String(e.message))), [request])
  useEffect(() => { void load() }, [load])
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const d = new FormData(event.currentTarget)
    const list = (name: string) => String(d.get(name) ?? '').split(';').map(value => value.trim()).filter(Boolean)
    const payload = { fictionalDocument: d.get('document'), givenName: d.get('givenName'), familyName: d.get('familyName'), birthDate: d.get('birthDate'), sex: d.get('sex'), admissionReason: d.get('reason'), baseConditions: list('conditions'), vitalSigns: { heartRate: d.get('heartRate'), bloodPressure: d.get('bloodPressure'), temperature: d.get('temperature'), oxygenSaturation: d.get('oxygenSaturation'), respiratoryRate: d.get('respiratoryRate') }, dailyEvolution: list('evolution'), currentTreatment: list('treatment'), indications: list('indications'), positiveStudies: list('studies'), version: editing?.version }
    try {
      await request(editing ? `/patients/${editing.id}` : '/patients', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(payload) })
      event.currentTarget.reset(); setEditing(undefined); await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar el paciente') }
  }
  return <CCard><CCardBody><h1>Pacientes ficticios</h1>{error && <p className="text-danger">{error}</p>}<CForm key={editing?.id ?? 'new'} className="row g-2 mb-4" onSubmit={e => void create(e)}>
      <CFormInput className="col-md-2" name="document" placeholder="Documento ficticio" required defaultValue={editing?.fictionalDocument} /><CFormInput className="col-md-2" name="givenName" placeholder="Nombre" required defaultValue={editing?.givenName} /><CFormInput className="col-md-2" name="familyName" placeholder="Apellido" required defaultValue={editing?.familyName} /><CFormInput className="col-md-2" name="birthDate" type="date" required defaultValue={editing?.birthDate} /><CFormInput className="col-md-2" name="sex" placeholder="Sexo" required defaultValue={editing?.sex} /><CFormInput className="col-md-2" name="reason" placeholder="Motivo ficticio" required defaultValue={editing?.admissionReason} />
      <CFormInput className="col-md-4" name="conditions" placeholder="Patologías; separadas por ;" defaultValue={editing?.baseConditions.join('; ')} /><CFormInput className="col-md-4" name="evolution" placeholder="Evolución; separada por ;" defaultValue={editing?.dailyEvolution.join('; ')} /><CFormInput className="col-md-4" name="treatment" placeholder="Tratamiento; separado por ;" defaultValue={editing?.currentTreatment.join('; ')} /><CFormInput className="col-md-4" name="indications" placeholder="Indicaciones; separadas por ;" defaultValue={editing?.indications.join('; ')} /><CFormInput className="col-md-4" name="studies" placeholder="Estudios positivos; separados por ;" defaultValue={editing?.positiveStudies.join('; ')} />
      <CFormInput className="col" name="heartRate" placeholder="FC" defaultValue={editing?.vitalSigns.heartRate} /><CFormInput className="col" name="bloodPressure" placeholder="TA" defaultValue={editing?.vitalSigns.bloodPressure} /><CFormInput className="col" name="temperature" placeholder="Temperatura" defaultValue={editing?.vitalSigns.temperature} /><CFormInput className="col" name="oxygenSaturation" placeholder="Sat. O₂" defaultValue={editing?.vitalSigns.oxygenSaturation} /><CFormInput className="col" name="respiratoryRate" placeholder="FR" defaultValue={editing?.vitalSigns.respiratoryRate} />
      <div className="col-auto"><CButton type="submit">{editing ? 'Guardar' : 'Crear'}</CButton>{editing && <CButton className="ms-2" color="secondary" type="button" onClick={() => setEditing(undefined)}>Cancelar</CButton>}</div>
    </CForm>
    <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Documento</CTableHeaderCell><CTableHeaderCell>Paciente</CTableHeaderCell><CTableHeaderCell>Motivo</CTableHeaderCell><CTableHeaderCell>Acción</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{patients.map(p => <CTableRow key={p.id}><CTableDataCell>{p.fictionalDocument}</CTableDataCell><CTableDataCell>{p.givenName} {p.familyName}</CTableDataCell><CTableDataCell>{p.admissionReason}</CTableDataCell><CTableDataCell><CButton size="sm" variant="outline" onClick={() => setEditing(p)}>Editar</CButton></CTableDataCell></CTableRow>)}</CTableBody></CTable>
  </CCardBody></CCard>
}
