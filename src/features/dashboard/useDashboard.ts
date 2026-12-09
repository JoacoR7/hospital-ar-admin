import { useCallback } from 'react'
import { useBedsApi } from '../../api/beds'
import { usePatientsApi } from '../../api/patients'
import { useAsync } from '../../shared/hooks/useAsync'
import { summarizeOccupancy } from './occupancy'

/** Datos de la vista general. `overview` queda vacío hasta la primera carga exitosa. */
export function useDashboard() {
  const bedsApi = useBedsApi()
  const patientsApi = usePatientsApi()
  const loader = useCallback(async () => {
    const [beds, patients] = await Promise.all([bedsApi.listAll(), patientsApi.count()])
    return { beds, patients }
  }, [bedsApi, patientsApi])
  const { data: overview, error, loading, reload } = useAsync(loader, 'No fue posible cargar el resumen')
  const beds = overview?.beds ?? []
  return { overview, beds, occupancy: summarizeOccupancy(beds), error, loading, reload }
}
