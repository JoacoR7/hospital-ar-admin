import { CBadge, CForm, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { CrudFormActions, CrudView, type CrudMode } from '../components/CrudView'
import { RowActionsMenu } from '../components/RowActionsMenu'
import { useApi } from '../services/api'
import type { Assignment, Bed, Me, Page, Patient } from '../types'
import { isRoot } from '../authorization'

export function AssignmentsPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const root = isRoot(me)
  const { request } = useApi()
  const [beds, setBeds] = useState<Bed[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [error, setError] = useState('')
  const [mode, setMode] = useState<CrudMode>('list')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const [bedPage, patientPage] = await Promise.all([
        request<Page<Bed>>('/beds?size=100'), request<Page<Patient>>('/patients?size=100'),
      ])
      const histories = await Promise.all(bedPage.content.map(bed => request<Assignment[]>(`/beds/${bed.id}/assignments`)))
      setBeds(bedPage.content)
      setPatients(patientPage.content)
      setAssignments(histories.flat().sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt)))
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar asignaciones') }
  }, [request])
  useEffect(() => { void load() }, [load])

  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const bed = beds.find(value => value.id === data.get('bedId'))
    const patient = patients.find(value => value.id === data.get('patientId'))
    if (!bed || !patient) { setError('Seleccioná una cama y un paciente disponibles.'); return }
    setError('')
    setBusy(true)
    try {
      await request('/bed-assignments', { method: 'POST', body: JSON.stringify({
        bedId: bed.id, patientId: patient.id, bedVersion: bed.version, patientVersion: patient.version,
      }) })
      await load()
      setMode('list')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible asignar') }
    finally { setBusy(false) }
  }

  async function end(assignment: Assignment) {
    if (!confirm('¿Finalizar esta asignación?')) return
    try {
      setError('')
      await request(`/bed-assignments/${assignment.id}/end`, { method: 'POST', body: JSON.stringify({ assignmentVersion: assignment.version, reason: 'Finalizada desde administración web' }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible finalizar') }
  }

  async function deleteAssignment(assignment: Assignment) {
    if (!confirm('¿Eliminar esta asignación? La cama quedará disponible y la asignación dejará de aparecer.')) return
    try {
      setError('')
      await request<void>(`/bed-assignments/${assignment.id}?version=${assignment.version}`, { method: 'DELETE' })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible eliminar la asignación') }
  }

  const activeAssignments = assignments.filter(value => !value.endedAt)
  const occupiedBeds = new Set(activeAssignments.map(value => value.bedId))
  const assignedPatients = new Set(activeAssignments.map(value => value.patientId))
  const availableBeds = beds.filter(bed => bed.status === 'AVAILABLE' && !occupiedBeds.has(bed.id))
  const availablePatients = patients.filter(patient => !assignedPatients.has(patient.id))

  return <CrudView title="Asignaciones" singular="asignación" mode={mode} onCreate={() => { setError(''); setMode('create') }} onBack={() => { setError(''); setMode('list') }} description={mode === 'list' ? 'Consultá las asignaciones activas y finalizadas.' : undefined} error={error}>
    {mode === 'list' ? <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Acciones</CTableHeaderCell><CTableHeaderCell>Cama</CTableHeaderCell><CTableHeaderCell>Paciente</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell><CTableHeaderCell>Desde</CTableHeaderCell><CTableHeaderCell>Hasta</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{assignments.map(assignment => {
      const bed = beds.find(value => value.id === assignment.bedId)
      const patient = patients.find(value => value.id === assignment.patientId)
      return <CTableRow key={assignment.id}>
        <CTableDataCell>{!assignment.endedAt || root ? <RowActionsMenu itemLabel={`asignación de ${patient?.givenName ?? 'paciente'} a ${bed?.visibleCode ?? 'cama'}`} actions={[
          ...(!assignment.endedAt ? [{ label: 'Finalizar', onClick: () => void end(assignment), tone: 'warning' as const }] : []),
          ...(root ? [{ label: 'Eliminar', onClick: () => void deleteAssignment(assignment), tone: 'danger' as const }] : []),
        ]} /> : '—'}</CTableDataCell>
        <CTableDataCell>{bed?.visibleCode ?? 'Cama no disponible'}</CTableDataCell>
        <CTableDataCell>{patient ? `${patient.givenName} ${patient.familyName}` : 'Paciente no disponible'}</CTableDataCell>
        <CTableDataCell><CBadge color={assignment.endedAt ? 'secondary' : 'success'}>{assignment.endedAt ? 'Finalizada' : 'Activa'}</CBadge></CTableDataCell>
        <CTableDataCell>{new Date(assignment.startedAt).toLocaleString()}</CTableDataCell>
        <CTableDataCell>{assignment.endedAt ? new Date(assignment.endedAt).toLocaleString() : '—'}</CTableDataCell>
      </CTableRow>
    })}</CTableBody></CTable>
      : <CForm className="crud-form" onSubmit={event => void assign(event)}>
        <div className="crud-form-intro"><h2>Datos de la asignación</h2><p>Elegí una cama disponible y un paciente sin asignación activa.</p></div>
        <div className="crud-field-grid">
          <div><CFormLabel htmlFor="assignment-bed">Cama disponible</CFormLabel><CFormSelect id="assignment-bed" name="bedId" required defaultValue=""><option value="" disabled>Seleccioná una cama</option>{availableBeds.map(bed => <option key={bed.id} value={bed.id}>{bed.visibleCode} · {bed.sector}/{bed.room}</option>)}</CFormSelect></div>
          <div><CFormLabel htmlFor="assignment-patient">Paciente</CFormLabel><CFormSelect id="assignment-patient" name="patientId" required defaultValue=""><option value="" disabled>Seleccioná un paciente</option>{availablePatients.map(patient => <option key={patient.id} value={patient.id}>{patient.givenName} {patient.familyName}</option>)}</CFormSelect></div>
        </div>
        {(!availableBeds.length || !availablePatients.length) && <p className="crud-form-note">Necesitás al menos una cama disponible y un paciente sin asignación activa.</p>}
        <CrudFormActions mode="create" busy={busy} submitDisabled={!availableBeds.length || !availablePatients.length} onCancel={() => { setError(''); setMode('list') }} />
      </CForm>}
  </CrudView>
}
