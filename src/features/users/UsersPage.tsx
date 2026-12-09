import { CCard, CCardBody } from '@coreui/react'
import { EmptyState } from '../../shared/components/EmptyState'
import { PageHeader } from '../../shared/components/PageHeader'
import { TableToolbar } from '../../shared/components/TableToolbar'
import { UserForm } from './UserForm'
import { UserTable } from './UserTable'
import { useUsers } from './useUsers'

export function UsersPage() {
  const { users, error, loading, saving, create, update } = useUsers()
  return (
    <>
      <PageHeader
        icon="shield"
        title="Usuarios"
        description="Administrá los accesos y roles del equipo de Hospital AR."
      />
      <CCard>
        <CCardBody>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          <UserForm saving={saving} onCreate={(user, onSaved) => void create(user, onSaved)} />
          <TableToolbar
            title="Equipo registrado"
            count={users.length}
            description="Accesos y permisos de cada integrante"
          />
          {loading ? (
            <EmptyState loading text="" />
          ) : error && !users.length ? (
            <EmptyState text="No pudimos cargar los usuarios" />
          ) : !users.length ? (
            <EmptyState text="Todavía no hay usuarios registrados" />
          ) : (
            <UserTable users={users} saving={saving} onUpdate={(user, changes) => void update(user, changes)} />
          )}
        </CCardBody>
      </CCard>
    </>
  )
}
