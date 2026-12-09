import { CButton, CCard, CCardBody, CForm, CFormInput, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useApi } from '../api/client'
import type { Bed, Me, Page } from '../types'
import { isRoot } from '../auth/authorization'
import { EmptyState } from '../shared/components/EmptyState'
import { PageHeader } from '../shared/components/PageHeader'
import { StatusBadge } from '../shared/components/StatusBadge'
import { Icon } from '../shared/components/Icon'

export function BedsPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const { request, download, file } = useApi()
  const [beds, setBeds] = useState<Bed[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Bed>()
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const root = isRoot(me)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const page = await request<Page<Bed>>('/beds?size=100'); setBeds(page.content) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible cargar las camas') }
    finally { setLoading(false) }
  }, [request])
  useEffect(() => { void load() }, [load])
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (editing?.status === 'OCCUPIED') data.set('status', 'OCCUPIED')
    setError(''); setSaving(true)
    try {
      await request(editing ? `/beds/${editing.id}` : '/beds', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ visibleCode: data.get('code'), sector: data.get('sector'), room: data.get('room'), status: data.get('status'), version: editing?.version }) })
      form.reset(); setEditing(undefined); await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar la cama') }
    finally { setSaving(false) }
  }
  async function rotate(id: string) {
    if (!confirm('¿Rotar el QR? El anterior quedará inválido.')) return
    setError('')
    try { await request(`/beds/${id}/qr-rotations`, { method: 'POST' }); await load() }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible rotar el QR') }
  }
  async function downloadQr(bed: Bed) {
    try { await download(`/beds/${bed.id}/qr.svg`, `hospital-ar-${bed.visibleCode}.svg`) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible descargar el QR') }
  }
  async function viewQr(bed: Bed) {
    setError('')
    const tab = window.open('about:blank', '_blank')
    if (!tab) { setError('Permití abrir pestañas emergentes para ver el QR.'); return }
    tab.opener = null
    tab.document.title = `QR ${bed.visibleCode}`
    tab.document.body.textContent = 'Cargando QR…'
    try {
      const qr = await file(`/beds/${bed.id}/qr.svg`)
      if (tab.closed) return
      const objectUrl = URL.createObjectURL(qr)
      tab.location.replace(objectUrl)
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
    } catch (failure) {
      tab.close()
      setError(failure instanceof Error ? failure.message : 'No fue posible abrir el QR')
    }
  }
  const filtered = beds.filter(bed => `${bed.visibleCode} ${bed.sector} ${bed.room}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')))
  return <><PageHeader icon="bed" title="Camas" description="Organizá la disponibilidad, las ubicaciones y los códigos QR." />
    <CCard><CCardBody>{error && <p className="text-danger" role="alert">{error}</p>}
      {root && <><h2 className="form-section-heading">{editing ? `Editar cama ${editing.visibleCode}` : 'Registrar una cama'}<span>Completá los datos de ubicación y disponibilidad.</span></h2>
        <CForm key={editing?.id ?? 'new'} className="row g-2 mb-4" onSubmit={e => void create(e)}>
          <div className="col"><CFormLabel htmlFor="bed-code">Código de cama</CFormLabel><CFormInput id="bed-code" name="code" placeholder="Ej. BED-23" required defaultValue={editing?.visibleCode} /></div>
          <div className="col"><CFormLabel htmlFor="bed-sector">Sector</CFormLabel><CFormInput id="bed-sector" name="sector" placeholder="Ej. Clínica médica" required defaultValue={editing?.sector} /></div>
          <div className="col"><CFormLabel htmlFor="bed-room">Habitación</CFormLabel><CFormInput id="bed-room" name="room" placeholder="Ej. 203" required defaultValue={editing?.room} /></div>
          <div className="col"><CFormLabel htmlFor="bed-status">Estado</CFormLabel><CFormSelect id="bed-status" name="status" disabled={editing?.status === 'OCCUPIED'} defaultValue={editing?.status ?? 'AVAILABLE'}>{editing?.status === 'OCCUPIED' && <option value="OCCUPIED">Ocupada</option>}<option value="AVAILABLE">Disponible</option><option value="OUT_OF_SERVICE">Fuera de servicio</option><option value="DISABLED">Deshabilitada</option></CFormSelect></div>
          <div className="col-auto align-self-end"><CButton color="primary" type="submit" disabled={saving}>{saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear cama'}</CButton>{editing && <CButton type="button" color="secondary" className="ms-2" onClick={() => setEditing(undefined)}>Cancelar</CButton>}</div>
        </CForm></>}
      <div className="table-toolbar"><div><h2>Camas registradas <span className="count-badge">{beds.length}</span></h2><p>Disponibilidad y ubicación de cada cama</p></div><div className="search-field"><Icon name="search" size={16} /><CFormInput aria-label="Buscar camas" placeholder="Buscar código, sector o habitación" value={search} onChange={event => setSearch(event.target.value)} /></div></div>
      {loading ? <EmptyState loading text="" /> : error && !beds.length ? <EmptyState text="No pudimos cargar las camas" /> : !filtered.length ? <EmptyState text={search ? 'No encontramos camas con esa búsqueda' : 'Todavía no hay camas registradas'} /> : <CTable responsive striped><CTableHead><CTableRow><CTableHeaderCell>Código</CTableHeaderCell><CTableHeaderCell>Ubicación</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell><CTableHeaderCell>QR y acciones</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{filtered.map(b => <CTableRow key={b.id}><CTableDataCell><span className="table-code"><Icon name="bed" size={16} />{b.visibleCode}</span></CTableDataCell><CTableDataCell>{b.sector}<span className="cell-detail">Habitación {b.room}</span></CTableDataCell><CTableDataCell><StatusBadge status={b.status} /></CTableDataCell><CTableDataCell><CButton size="sm" color="primary" variant="outline" onClick={() => void viewQr(b)} title="Abrir QR en otra pestaña">Ver QR</CButton><CButton size="sm" color="primary" className="ms-2" variant="outline" onClick={() => void downloadQr(b)}>Descargar QR</CButton>{root && <><CButton size="sm" color="primary" className="ms-2" variant="outline" onClick={() => { setEditing(b); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Editar</CButton><CButton size="sm" color="warning" className="ms-2" onClick={() => void rotate(b.id)}>Rotar QR</CButton></>}</CTableDataCell></CTableRow>)}</CTableBody></CTable>}
    </CCardBody></CCard></>
}
