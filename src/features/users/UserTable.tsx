import {
  CButton,
  CFormSelect,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import { mainRole } from '../../auth/authorization'
import { Badge } from '../../shared/components/StatusBadge'
import type { Role, UserAccount } from '../../types'
import { RoleOptions } from './RoleOptions'

type UserTableProps = {
  users: UserAccount[]
  saving: boolean
  onUpdate: (user: UserAccount, changes: { enabled: boolean; role: Role }) => void
}

export function UserTable({ users, saving, onUpdate }: UserTableProps) {
  return (
    <CTable striped responsive>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell>Usuario</CTableHeaderCell>
          <CTableHeaderCell>Nombre</CTableHeaderCell>
          <CTableHeaderCell>Rol</CTableHeaderCell>
          <CTableHeaderCell>Estado</CTableHeaderCell>
          <CTableHeaderCell>Acciones</CTableHeaderCell>
        </CTableRow>
      </CTableHead>
      <CTableBody>
        {users.map(user => {
          const role: Role = mainRole(user.roles) ?? 'ENFERMERO'
          return (
            <CTableRow key={user.id}>
              <CTableDataCell>{user.username}</CTableDataCell>
              <CTableDataCell>{user.displayName}</CTableDataCell>
              <CTableDataCell>
                <CFormSelect
                  size="sm"
                  aria-label={`Rol de ${user.username}`}
                  value={role}
                  disabled={saving}
                  onChange={event => onUpdate(user, { enabled: user.enabled, role: event.target.value as Role })}
                >
                  <RoleOptions />
                </CFormSelect>
              </CTableDataCell>
              <CTableDataCell>
                {user.enabled ? <Badge label="Activo" tone="green" /> : <Badge label="Deshabilitado" tone="gray" />}
              </CTableDataCell>
              <CTableDataCell>
                <CButton
                  size="sm"
                  color={user.enabled ? 'danger' : 'success'}
                  variant="outline"
                  disabled={saving}
                  onClick={() => onUpdate(user, { enabled: !user.enabled, role })}
                >
                  {user.enabled ? 'Deshabilitar' : 'Habilitar'}
                </CButton>
              </CTableDataCell>
            </CTableRow>
          )
        })}
      </CTableBody>
    </CTable>
  )
}
