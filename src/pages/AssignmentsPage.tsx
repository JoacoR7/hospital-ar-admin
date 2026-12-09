import { CButton, CCard, CCardBody, CForm, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useApi } from '../services/api'
import type { Assignment, Bed, Page, Patient } from '../types'
import { EmptyState } from '../shared/components/EmptyState'
import { PageHeader } from '../shared/components/PageHeader'

export function AssignmentsPage() {
  const { request } = useApi()
  const [beds, setBeds] = useState<Bed[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [bedPage, patientPage] = await Promise.all([request<Page<Bed>>('/beds?size=100'), request<Page<Patient>>('/patients?size=100')])
      const histories = await Promise.all(bedPage.content.map(bed => request<Assignment[]>(`/beds/${bed.id}/assignments`)))
      setBeds(bedPage.content); setPatients(patientPage.content)
      setAssignments(histories.flat().filter(assignment => !assignment.endedAt))
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar las asignaciones') }
    finally { setLoading(false) }
  }, [request])
  useEffect(() => { void load() }, [load])

  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const bed = beds.find(value => value.id === data.get('bedId'))
    const patient = patients.find(value => value.id === data.get('patientId'))
    if (!bed || !patient) return
    setSaving(true); setError('')
    try {
      await request('/bed-assignments', { method: 'POST', body: JSON.stringify({ bedId: bed.id, patientId: patient.id, bedVersion: bed.version, patientVersion: patient.version }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible asignar') }
    finally { setSaving(false) }
  }
  async function end(assignment: Assignment) {
    if (!confirm('¿Finalizar esta asignación?')) return
    setSaving(true); setError('')
    try {
      await request(`/bed-assignments/${assignment.id}/end`, { method: 'POST', body: JSON.stringify({ assignmentVersion: assignment.version, reason: 'Finalizada desde administración web' }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible finalizar') }
    finally { setSaving(false) }
  }
  const occupiedBeds = new Set(assignments.map(value => value.bedId))
  const assignedPatients = new Set(assignments.map(value => value.patientId))
  const availableBeds = beds.filter(bed => bed.status === 'AVAILABLE' && !occupiedBeds.has(bed.id))
  const availablePatients = patients.filter(patient => !assignedPatients.has(patient.id))
  return <><PageHeader icon="link" title="Asignaciones" description="Conectá a cada paciente con una cama disponible y gestioná su estadía." />
    <CCard><CCardBody>{error && <p className="text-danger" role="alert">{error}</p>}
      <h2 className="form-section-heading">Nueva asignación<span>Elegí una cama y el paciente que la ocupará.</span></h2>
      <CForm className="row g-2 mb-4" onSubmit={event => void assign(event)}>
        <div className="col"><CFormLabel htmlFor="assignment-bed">Cama disponible</CFormLabel><CFormSelect id="assignment-bed" name="bedId" required defaultValue="" disabled={loading || saving}><option value="" disabled>Seleccioná una cama</option>{availableBeds.map(bed => <option key={bed.id} value={bed.id}>{bed.visibleCode} · {bed.sector} / {bed.room}</option>)}</CFormSelect></div>
        <div className="col"><CFormLabel htmlFor="assignment-patient">Paciente</CFormLabel><CFormSelect id="assignment-patient" name="patientId" required defaultValue="" disabled={loading || saving}><option value="" disabled>Seleccioná un paciente</option>{availablePatients.map(patient => <option key={patient.id} value={patient.id}>{patient.givenName} {patient.familyName}</option>)}</CFormSelect></div>
        <div className="col-auto"><CButton color="primary" type="submit" disabled={loading || saving || !availableBeds.length || !availablePatients.length}>{saving ? 'Guardando…' : 'Asignar cama'}</CButton></div>
      </CForm>
      {!loading && !error && (!availableBeds.length || !availablePatients.length) && <p className="inline-notice">{!availableBeds.length ? 'No hay camas disponibles para una nueva asignación.' : 'Todos los pacientes registrados ya tienen una cama asignada.'}</p>}
      <div className="table-toolbar"><div><h2>Asignaciones activas <span className="count-badge">{assignments.length}</span></h2><p>Pacientes con una cama asignada actualmente</p></div></div>
      {loading ? <EmptyState loading text="" /> : error && !assignments.length ? <EmptyState text="No pudimos cargar las asignaciones" /> : !assignments.length ? <EmptyState text="Todavía no hay asignaciones activas" /> : <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Cama</CTableHeaderCell><CTableHeaderCell>Paciente</CTableHeaderCell><CTableHeaderCell>Fecha de ingreso</CTableHeaderCell><CTableHeaderCell>Acción</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{assignments.map(assignment => { const bed = beds.find(value => value.id === assignment.bedId); const patient = patients.find(value => value.id === assignment.patientId); return <CTableRow key={assignment.id}><CTableDataCell>{bed?.visibleCode ?? 'Cama no disponible'}</CTableDataCell><CTableDataCell>{patient ? `${patient.givenName} ${patient.familyName}` : 'Paciente no disponible'}</CTableDataCell><CTableDataCell>{new Date(assignment.startedAt).toLocaleString('es-AR')}</CTableDataCell><CTableDataCell><CButton size="sm" color="danger" variant="outline" disabled={saving} onClick={() => void end(assignment)}>Finalizar estadía</CButton></CTableDataCell></CTableRow> })}</CTableBody></CTable>}
    </CCardBody></CCard></>
}
