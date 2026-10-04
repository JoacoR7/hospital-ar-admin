import { CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle } from '@coreui/react'

export interface RowAction {
  label: string
  onClick: () => void
  tone?: 'danger' | 'warning'
}

export function RowActionsMenu({ itemLabel, actions }: { itemLabel: string, actions: RowAction[] }) {
  return <CDropdown portal placement="bottom-start" popperConfig={{ strategy: 'fixed' }}>
    <CDropdownToggle size="sm" className="crud-actions-toggle" aria-label={`Acciones de ${itemLabel}`}>Acciones</CDropdownToggle>
    <CDropdownMenu className="crud-actions-menu">
      {actions.map(action => <CDropdownItem
        key={action.label}
        as="button"
        type="button"
        className={action.tone ? `crud-actions-item--${action.tone}` : undefined}
        onClick={action.onClick}
      >{action.label}</CDropdownItem>)}
    </CDropdownMenu>
  </CDropdown>
}
