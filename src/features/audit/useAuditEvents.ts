import { useAuditApi } from '../../api/audit'
import { useAsync } from '../../shared/hooks/useAsync'

/** Los últimos eventos registrados por la auditoría del backend. */
export function useAuditEvents() {
  const api = useAuditApi()
  const { data: events = [], error, loading, reload } = useAsync(api.list, 'No fue posible cargar la auditoría')
  return { events, error, loading, reload }
}
