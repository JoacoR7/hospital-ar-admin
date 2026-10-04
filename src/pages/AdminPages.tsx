import { CCard, CCardBody, CForm, CFormInput, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { CrudFormActions, CrudView, type CrudMode } from '../components/CrudView'
import { RowActionsMenu } from '../components/RowActionsMenu'
import { useApi } from '../services/api'
import type { Me, Page, UserAccount } from '../types'

export function UsersPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const { request } = useApi()
  const [users, setUsers] = useState<UserAccount[]>([])
  const [error, setError] = useState('')
  const [mode, setMode] = useState<CrudMode>('list')
  const [editing, setEditing] = useState<UserAccount>()
  const [busy, setBusy] = useState(false)
  const load = useCallback(() => request<Page<UserAccount>>('/users?size=100')
    .then(page => setUsers(page.content)).catch(failure => setError(String(failure.message))), [request])
  useEffect(() => { void load() }, [load])

  function openCreate() { setEditing(undefined); setError(''); setMode('create') }
  function openEdit(user: UserAccount) { setEditing(user); setError(''); setMode('edit') }
  function backToList() { setEditing(undefined); setError(''); setMode('list') }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      if (editing) {
        await request(`/users/${editing.id}`, { method: 'PUT', body: JSON.stringify({
          displayName: data.get('displayName'), enabled: data.get('enabled') === 'true',
          roles: [data.get('role')], version: editing.version,
        }) })
      } else {
        await request('/users', { method: 'POST', body: JSON.stringify({
          username: data.get('username'), displayName: data.get('displayName'),
          initialPassword: data.get('initialPassword'), roles: [data.get('role')],
        }) })
      }
      await load()
      setEditing(undefined)
      setMode('list')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar el usuario') }
    finally { setBusy(false) }
  }

  async function toggleEnabled(user: UserAccount) {
    setError('')
    try {
      await request(`/users/${user.id}`, { method: 'PUT', body: JSON.stringify({
        displayName: user.displayName, enabled: !user.enabled, roles: user.roles, version: user.version,
      }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible actualizar el usuario') }
  }

  async function deleteUser(user: UserAccount) {
    if (!confirm(`¿Eliminar al usuario ${user.username}? Se deshabilitará su acceso y dejará de aparecer en la lista.`)) return
    try {
      setError('')
      await request<void>(`/users/${user.id}?version=${user.version}`, { method: 'DELETE' })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible eliminar el usuario') }
  }

  return <CrudView title="Usuarios" singular="usuario" mode={mode} onCreate={openCreate} onBack={backToList} description={mode === 'list' ? 'Administrá los accesos y roles del equipo.' : undefined} error={error}>
    {mode === 'list' ? <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Acciones</CTableHeaderCell><CTableHeaderCell>Usuario</CTableHeaderCell><CTableHeaderCell>Nombre</CTableHeaderCell><CTableHeaderCell>Rol</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{users.map(user => <CTableRow key={user.id}><CTableDataCell><RowActionsMenu itemLabel={`usuario ${user.username}`} actions={[
      { label: 'Editar', onClick: () => openEdit(user) },
      { label: user.enabled ? 'Deshabilitar' : 'Habilitar', onClick: () => void toggleEnabled(user), tone: user.enabled ? 'danger' : undefined },
      ...(user.id !== me.userId ? [{ label: 'Eliminar', onClick: () => void deleteUser(user), tone: 'danger' as const }] : []),
    ]} /></CTableDataCell><CTableDataCell>{user.username}</CTableDataCell><CTableDataCell>{user.displayName}</CTableDataCell><CTableDataCell>{user.roles.includes('ROOT') ? 'ROOT' : 'MEDICO'}</CTableDataCell><CTableDataCell>{user.enabled ? 'Activo' : 'Deshabilitado'}</CTableDataCell></CTableRow>)}</CTableBody></CTable>
      : <CForm key={editing?.id ?? 'new'} className="crud-form" onSubmit={event => void save(event)}>
        <div className="crud-form-intro"><h2>Datos del usuario</h2><p>{editing ? 'Actualizá el nombre visible, el rol o el estado.' : 'La contraseña inicial es temporal: Keycloak obliga a cambiarla en el primer acceso.'}</p></div>
        <div className="crud-field-grid">
          {mode === 'create' && <div><CFormLabel htmlFor="user-username">Usuario</CFormLabel><CFormInput id="user-username" name="username" required maxLength={120} autoComplete="username" /></div>}
          <div><CFormLabel htmlFor="user-display-name">Nombre visible</CFormLabel><CFormInput id="user-display-name" name="displayName" required maxLength={160} defaultValue={editing?.displayName} /></div>
          {mode === 'create' && <div><CFormLabel htmlFor="user-password">Contraseña temporal</CFormLabel><CFormInput id="user-password" name="initialPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /><small className="crud-field-help">Entre 12 y 128 caracteres.</small></div>}
          <div><CFormLabel htmlFor="user-role">Rol</CFormLabel><CFormSelect id="user-role" name="role" defaultValue={editing?.roles.includes('ROOT') ? 'ROOT' : 'MEDICO'}><option value="MEDICO">MEDICO</option><option value="ROOT">ROOT</option></CFormSelect></div>
          {mode === 'edit' && <div><CFormLabel htmlFor="user-enabled">Estado</CFormLabel><CFormSelect id="user-enabled" name="enabled" defaultValue={String(editing?.enabled)}><option value="true">Activo</option><option value="false">Deshabilitado</option></CFormSelect></div>}
        </div>
        <CrudFormActions mode={mode} busy={busy} onCancel={backToList} />
      </CForm>}
  </CrudView>
}

export function AuditPage() {
  const { request } = useApi()
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const columns = ['occurredAt', 'actorUsername', 'action', 'entityType', 'outcome', 'correlationId']
  useEffect(() => { void request<Page<Record<string, unknown>>>('/audit-events?size=100').then(page => setRows(page.content)) }, [request])
  return <CCard><CCardBody><h1>Auditoría</h1><CTable striped responsive><CTableHead><CTableRow>{columns.map(column => <CTableHeaderCell key={column}>{column}</CTableHeaderCell>)}</CTableRow></CTableHead><CTableBody>{rows.map((row, index) => <CTableRow key={String(row.id ?? index)}>{columns.map(column => <CTableDataCell key={column}>{String(row[column] ?? '')}</CTableDataCell>)}</CTableRow>)}</CTableBody></CTable></CCardBody></CCard>
}
