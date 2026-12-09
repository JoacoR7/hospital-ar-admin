import { useCallback, useState } from 'react'
import { useAssignmentsApi } from '../../api/assignments'
import { useBedsApi } from '../../api/beds'
import { usePatientsApi } from '../../api/patients'
import { useAsync } from '../../shared/hooks/useAsync'
import { errorMessage } from '../../shared/utils/errors'
import type { Assignment } from '../../types'

/** Estado y acciones de la pantalla de asignaciones. */
export function useAssignments() {
  const bedsApi = useBedsApi()
  const patientsApi = usePatientsApi()
  const assignmentsApi = useAssignmentsApi()
  const loader = useCallback(async () => {
    const [beds, patients] = await Promise.all([bedsApi.list(), patientsApi.list()])
    // El backend no ofrece una consulta de asignaciones activas: se revisa el historial de cada cama.
    const histories = await Promise.all(beds.map(bed => assignmentsApi.forBed(bed.id)))
    return { beds, patients, assignments: histories.flat().filter(assignment => !assignment.endedAt) }
  }, [bedsApi, patientsApi, assignmentsApi])
  const { data, error, setError, loading, reload } = useAsync(loader, 'No fue posible cargar las asignaciones')
  const [saving, setSaving] = useState(false)

  const beds = data?.beds ?? []
  const patients = data?.patients ?? []
  const assignments = data?.assignments ?? []
  const occupiedBeds = new Set(assignments.map(assignment => assignment.bedId))
  const assignedPatients = new Set(assignments.map(assignment => assignment.patientId))
  const availableBeds = beds.filter(bed => bed.status === 'AVAILABLE' && !occupiedBeds.has(bed.id))
  const availablePatients = patients.filter(patient => !assignedPatients.has(patient.id))

  async function assign(bedId: string, patientId: string) {
    const bed = beds.find(value => value.id === bedId)
    const patient = patients.find(value => value.id === patientId)
    if (!bed || !patient) return
    setSaving(true)
    setError('')
    try {
      await assignmentsApi.create({
        bedId: bed.id,
        patientId: patient.id,
        bedVersion: bed.version,
        patientVersion: patient.version,
      })
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible asignar'))
    } finally {
      setSaving(false)
    }
  }

  async function end(assignment: Assignment) {
    setSaving(true)
    setError('')
    try {
      await assignmentsApi.end(assignment, 'Finalizada desde administración web')
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible finalizar'))
    } finally {
      setSaving(false)
    }
  }

  return { beds, patients, assignments, availableBeds, availablePatients, error, loading, saving, assign, end }
}
