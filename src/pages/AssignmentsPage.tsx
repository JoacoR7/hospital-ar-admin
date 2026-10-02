import { CButton, CCard, CCardBody, CForm, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useApi } from '../services/api'
import type { Assignment, Bed, Page, Patient } from '../types'

export function AssignmentsPage() {
  const { request } = useApi()
  const [beds, setBeds] = useState<Bed[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [bedPage, patientPage] = await Promise.all([
        request<Page<Bed>>('/beds?size=100'), request<Page<Patient>>('/patients?size=100'),
      ])
      const histories = await Promise.all(bedPage.content.map(bed => request<Assignment[]>(`/beds/${bed.id}/assignments`)))
      setBeds(bedPage.content)
      setPatients(patientPage.content)
      setAssignments(histories.flat().filter(assignment => !assignment.endedAt))
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar asignaciones') }
  }, [request])
  useEffect(() => { void load() }, [load])

  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const bed = beds.find(value => value.id === data.get('bedId'))
    const patient = patients.find(value => value.id === data.get('patientId'))
    if (!bed || !patient) return
    try {
      await request('/bed-assignments', { method: 'POST', body: JSON.stringify({
        bedId: bed.id, patientId: patient.id, bedVersion: bed.version, patientVersion: patient.version,
      }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible asignar') }
  }

  async function end(assignment: Assignment) {
    if (!confirm('¿Finalizar esta asignación?')) return
    try {
      await request(`/bed-assignments/${assignment.id}/end`, { method: 'POST', body: JSON.stringify({ assignmentVersion: assignment.version, reason: 'Finalizada desde administración web' }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible finalizar') }
  }

  const occupiedBeds = new Set(assignments.map(value => value.bedId))
  const assignedPatients = new Set(assignments.map(value => value.patientId))
  return <CCard><CCardBody><h1>Asignaciones</h1>{error && <p className="text-danger">{error}</p>}
    <CForm className="row g-2 mb-4" onSubmit={event => void assign(event)}>
      <CFormSelect className="col" name="bedId" required defaultValue=""><option value="" disabled>Cama disponible</option>{beds.filter(bed => bed.status === 'AVAILABLE' && !occupiedBeds.has(bed.id)).map(bed => <option key={bed.id} value={bed.id}>{bed.visibleCode} · {bed.sector}/{bed.room}</option>)}</CFormSelect>
      <CFormSelect className="col" name="patientId" required defaultValue=""><option value="" disabled>Paciente ficticio</option>{patients.filter(patient => !assignedPatients.has(patient.id)).map(patient => <option key={patient.id} value={patient.id}>{patient.givenName} {patient.familyName}</option>)}</CFormSelect>
      <CButton className="col-auto" type="submit">Asignar</CButton>
    </CForm>
    <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Cama</CTableHeaderCell><CTableHeaderCell>Paciente</CTableHeaderCell><CTableHeaderCell>Desde</CTableHeaderCell><CTableHeaderCell>Acción</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{assignments.map(assignment => { const bed = beds.find(value => value.id === assignment.bedId); const patient = patients.find(value => value.id === assignment.patientId); return <CTableRow key={assignment.id}><CTableDataCell>{bed?.visibleCode}</CTableDataCell><CTableDataCell>{patient?.givenName} {patient?.familyName}</CTableDataCell><CTableDataCell>{new Date(assignment.startedAt).toLocaleString()}</CTableDataCell><CTableDataCell><CButton size="sm" color="danger" variant="outline" onClick={() => void end(assignment)}>Finalizar</CButton></CTableDataCell></CTableRow> })}</CTableBody></CTable>
  </CCardBody></CCard>
}
