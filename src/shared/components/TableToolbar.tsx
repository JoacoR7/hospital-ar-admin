import { CFormInput } from '@coreui/react'
import { Icon } from './Icon'

type Search = { label: string; placeholder: string; value: string; onChange: (value: string) => void }
type TableToolbarProps = { title: string; count: number; description: string; search?: Search }

/** Título de una tabla con la cantidad de elementos y, opcionalmente, un buscador. */
export function TableToolbar({ title, count, description, search }: TableToolbarProps) {
  return (
    <div className="table-toolbar">
      <div>
        <h2>
          {title} <span className="count-badge">{count}</span>
        </h2>
        <p>{description}</p>
      </div>
      {search && (
        <div className="search-field">
          <Icon name="search" size={16} />
          <CFormInput
            aria-label={search.label}
            placeholder={search.placeholder}
            value={search.value}
            onChange={event => search.onChange(event.target.value)}
          />
        </div>
      )}
    </div>
  )
}
