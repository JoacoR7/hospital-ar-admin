import { Icon } from './Icon'

/** Lo que se muestra en lugar de una lista mientras carga o cuando no tiene elementos. */
export function EmptyState({ text, loading = false }: { text: string; loading?: boolean }) {
  return (
    <div className="empty-state" role="status">
      <Icon name={loading ? 'refresh' : 'search'} size={28} />
      <strong>{loading ? 'Cargando información…' : text}</strong>
      {!loading && <span>Los registros aparecerán en esta sección.</span>}
    </div>
  )
}
