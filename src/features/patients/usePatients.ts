import { useState } from 'react'
import { usePatientsApi } from '../../api/patients'
import { useAsync } from '../../shared/hooks/useAsync'
import { errorMessage } from '../../shared/utils/errors'
import type { PatientInput } from '../../types'

/** Estado y acciones de la pantalla de pacientes. */
export function usePatients() {
  const api = usePatientsApi()
  const {
    data: patients = [],
    error,
    setError,
    loading,
    reload,
  } = useAsync(api.list, 'No fue posible cargar los pacientes')
  const [saving, setSaving] = useState(false)

  /** Crea o modifica el paciente. `onSaved` se ejecuta al guardar, antes de recargar la lista. */
  async function save(input: PatientInput, id: string | undefined, onSaved: () => void) {
    setError('')
    setSaving(true)
    try {
      await api.save(input, id)
      onSaved()
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible guardar el paciente'))
    } finally {
      setSaving(false)
    }
  }

  return { patients, error, loading, saving, save }
}
