import { CButton, CCard, CCardBody, CForm, CFormInput, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useApi } from '../api/client'
import type { AuditEvent, Page, Role, UserAccount } from '../types'
import { EmptyState } from '../shared/components/EmptyState'
import { PageHeader } from '../shared/components/PageHeader'
import { mainRole, roleLabels } from '../auth/authorization'

const roleOptions = (['MEDICO', 'ENFERMERO', 'ROOT'] as const).map(role => <option key={role} value={role}>{roleLabels[role]}</option>)

export function UsersPage() {
  const { request } = useApi()
  const [users, setUsers] = useState<UserAccount[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const page = await request<Page<UserAccount>>('/users?size=100'); setUsers(page.content) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar los usuarios') }
    finally { setLoading(false) }
  }, [request])
  useEffect(() => { void load() }, [load])
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setSaving(true)
    const form = event.currentTarget
    const data = new FormData(form)
    try {
      await request('/users', { method: 'POST', body: JSON.stringify({ username: data.get('username'), displayName: data.get('displayName'), initialPassword: data.get('initialPassword'), roles: [data.get('role')] }) })
      form.reset(); await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible crear el usuario') }
    finally { setSaving(false) }
  }
  async function update(user: UserAccount, enabled: boolean, role: Role) {
    setError(''); setSaving(true)
    try {
      await request(`/users/${user.id}`, { method: 'PUT', body: JSON.stringify({ displayName: user.displayName, enabled, roles: [role], version: user.version }) })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible actualizar el usuario') }
    finally { setSaving(false) }
  }
  return <><PageHeader icon="shield" title="Usuarios" description="Administrá los accesos y roles del equipo de Hospital AR." />
    <CCard><CCardBody>{error && <p className="text-danger" role="alert">{error}</p>}
      <h2 className="form-section-heading">Crear un usuario<span>Definí sus datos de acceso y su rol.</span></h2>
      <CForm className="row g-2 mb-3" onSubmit={event => void create(event)}>
        <div className="col"><CFormLabel htmlFor="user-name">Usuario</CFormLabel><CFormInput id="user-name" name="username" placeholder="Ej. m.garcia" required maxLength={120} autoComplete="off" /></div>
        <div className="col"><CFormLabel htmlFor="user-display">Nombre visible</CFormLabel><CFormInput id="user-display" name="displayName" placeholder="Nombre y apellido" required maxLength={160} /></div>
        <div className="col"><CFormLabel htmlFor="user-password">Clave temporal</CFormLabel><CFormInput id="user-password" name="initialPassword" type="password" placeholder="Mínimo 12 caracteres" required minLength={12} maxLength={128} autoComplete="new-password" /></div>
        <div className="col"><CFormLabel htmlFor="user-role">Rol de acceso</CFormLabel><CFormSelect id="user-role" name="role" defaultValue="MEDICO">{roleOptions}</CFormSelect></div>
        <div className="col-auto"><CButton color="primary" type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Crear usuario'}</CButton></div>
      </CForm><p className="field-hint mb-4">Con Keycloak, la contraseña temporal se cambia en el primer acceso.</p>
      <div className="table-toolbar"><div><h2>Equipo registrado <span className="count-badge">{users.length}</span></h2><p>Accesos y permisos de cada integrante</p></div></div>
      {loading ? <EmptyState loading text="" /> : error && !users.length ? <EmptyState text="No pudimos cargar los usuarios" /> : !users.length ? <EmptyState text="Todavía no hay usuarios registrados" /> : <CTable striped responsive><CTableHead><CTableRow><CTableHeaderCell>Usuario</CTableHeaderCell><CTableHeaderCell>Nombre</CTableHeaderCell><CTableHeaderCell>Rol</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell><CTableHeaderCell>Acciones</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{users.map(user => { const role: Role = mainRole(user.roles) ?? 'ENFERMERO'; return <CTableRow key={user.id}><CTableDataCell>{user.username}</CTableDataCell><CTableDataCell>{user.displayName}</CTableDataCell><CTableDataCell><CFormSelect size="sm" aria-label={`Rol de ${user.username}`} value={role} disabled={saving} onChange={event => void update(user, user.enabled, event.target.value as Role)}>{roleOptions}</CFormSelect></CTableDataCell><CTableDataCell><span className={`status-badge status-badge--${user.enabled ? 'green' : 'gray'}`}><i />{user.enabled ? 'Activo' : 'Deshabilitado'}</span></CTableDataCell><CTableDataCell><CButton size="sm" color={user.enabled ? 'danger' : 'success'} variant="outline" disabled={saving} onClick={() => void update(user, !user.enabled, role)}>{user.enabled ? 'Deshabilitar' : 'Habilitar'}</CButton></CTableDataCell></CTableRow> })}</CTableBody></CTable>}
    </CCardBody></CCard></>
}

export function AuditPage() {
  const { request } = useApi()
  const [rows, setRows] = useState<AuditEvent[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const page = await request<Page<AuditEvent>>('/audit-events?size=100'); setRows(page.content) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar la auditoría') }
    finally { setLoading(false) }
  }, [request])
  useEffect(() => { void load() }, [load])
  return <><PageHeader icon="audit" title="Auditoría" description="Consultá la trazabilidad de las acciones realizadas en la plataforma."><CButton color="primary" variant="outline" disabled={loading} onClick={() => void load()}>{loading ? 'Actualizando…' : 'Actualizar registros'}</CButton></PageHeader>
    <CCard><CCardBody>{error && <p className="text-danger" role="alert">{error}</p>}<div className="table-toolbar"><div><h2>Registro de actividad <span className="count-badge">{rows.length}</span></h2><p>Últimos eventos y resultados registrados</p></div></div>
      {loading ? <EmptyState loading text="" /> : error && !rows.length ? <EmptyState text="No pudimos cargar los eventos" /> : !rows.length ? <EmptyState text="Todavía no hay eventos registrados" /> : <CTable striped responsive><CTableHead><CTableRow>{['Fecha y hora', 'Usuario', 'Acción', 'Entidad', 'Resultado', 'Correlación'].map(column => <CTableHeaderCell key={column}>{column}</CTableHeaderCell>)}</CTableRow></CTableHead><CTableBody>{rows.map(row => <CTableRow key={row.id}><CTableDataCell>{new Date(row.occurredAt).toLocaleString('es-AR')}</CTableDataCell><CTableDataCell>{row.actorUsername}</CTableDataCell><CTableDataCell>{row.action}</CTableDataCell><CTableDataCell>{row.entityType}</CTableDataCell><CTableDataCell><span className="audit-outcome">{row.outcome}</span></CTableDataCell><CTableDataCell><code>{row.correlationId}</code></CTableDataCell></CTableRow>)}</CTableBody></CTable>}
    </CCardBody></CCard></>
}
