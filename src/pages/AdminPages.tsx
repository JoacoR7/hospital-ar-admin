import { CButton, CCard, CCardBody, CForm, CFormInput, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useApi } from '../services/api'
import type { Page, Role, UserAccount } from '../types'

export function UsersPage() {
  const { request } = useApi()
  const [users, setUsers] = useState<UserAccount[]>([])
  const [error, setError] = useState('')
  const load = useCallback(() => request<Page<UserAccount>>('/users?size=100')
    .then(page => setUsers(page.content)).catch(failure => setError(String(failure.message))), [request])
  useEffect(() => { void load() }, [load])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = event.currentTarget
    const data = new FormData(form)
    try {
      await request('/users', { method: 'POST', body: JSON.stringify({
        username: data.get('username'), displayName: data.get('displayName'),
        initialPassword: data.get('initialPassword'), roles: [data.get('role')],
      }) })
      form.reset()
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible crear el usuario') }
  }

  async function update(user: UserAccount, enabled: boolean, role: Role) {
    setError('')
    try {
      await request(`/users/${user.id}`, { method: 'PUT', body: JSON.stringify({
        displayName: user.displayName, enabled, roles: [role], version: user.version,
      }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible actualizar el usuario') }
  }

  return <CCard><CCardBody><h1>Usuarios</h1>
    <p>La contraseña inicial es temporal: Keycloak obliga a cambiarla en el primer acceso.</p>
    {error && <p className="text-danger">{error}</p>}
    <CForm className="row g-2 mb-4" onSubmit={event => void create(event)}>
      <CFormInput className="col" name="username" placeholder="Usuario" required maxLength={120} />
      <CFormInput className="col" name="displayName" placeholder="Nombre visible ficticio" required maxLength={160} />
      <CFormInput className="col" name="initialPassword" type="password" placeholder="Clave temporal (12+ caracteres)" required minLength={12} maxLength={128} autoComplete="new-password" />
      <CFormSelect className="col" name="role" defaultValue="MEDICO"><option value="MEDICO">MEDICO</option><option value="ROOT">ROOT</option></CFormSelect>
      <CButton className="col-auto" type="submit">Crear</CButton>
    </CForm>
    <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Usuario</CTableHeaderCell><CTableHeaderCell>Nombre</CTableHeaderCell><CTableHeaderCell>Rol</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell><CTableHeaderCell>Acciones</CTableHeaderCell></CTableRow></CTableHead>
      <CTableBody>{users.map(user => { const role: Role = user.roles.includes('ROOT') ? 'ROOT' : 'MEDICO'; return <CTableRow key={user.id}><CTableDataCell>{user.username}</CTableDataCell><CTableDataCell>{user.displayName}</CTableDataCell><CTableDataCell><CFormSelect size="sm" value={role} onChange={event => void update(user, user.enabled, event.target.value as Role)}><option value="MEDICO">MEDICO</option><option value="ROOT">ROOT</option></CFormSelect></CTableDataCell><CTableDataCell>{user.enabled ? 'Activo' : 'Deshabilitado'}</CTableDataCell><CTableDataCell><CButton size="sm" color={user.enabled ? 'danger' : 'success'} variant="outline" onClick={() => void update(user, !user.enabled, role)}>{user.enabled ? 'Deshabilitar' : 'Habilitar'}</CButton></CTableDataCell></CTableRow> })}</CTableBody>
    </CTable>
  </CCardBody></CCard>
}

export function AuditPage() {
  const { request } = useApi()
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const columns = ['occurredAt', 'actorUsername', 'action', 'entityType', 'outcome', 'correlationId']
  useEffect(() => { void request<Page<Record<string, unknown>>>('/audit-events?size=100').then(page => setRows(page.content)) }, [request])
  return <CCard><CCardBody><h1>Auditoría</h1><CTable striped responsive><CTableHead><CTableRow>{columns.map(column => <CTableHeaderCell key={column}>{column}</CTableHeaderCell>)}</CTableRow></CTableHead><CTableBody>{rows.map((row, index) => <CTableRow key={String(row.id ?? index)}>{columns.map(column => <CTableDataCell key={column}>{String(row[column] ?? '')}</CTableDataCell>)}</CTableRow>)}</CTableBody></CTable></CCardBody></CCard>
}
