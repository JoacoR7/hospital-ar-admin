import { CButton, CCard, CCardBody, CForm, CFormInput, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useApi } from '../services/api'
import type { Bed, Me, Page } from '../types'
import { isRoot } from '../authorization'

export function BedsPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const { request, download } = useApi()
  const [beds, setBeds] = useState<Bed[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Bed>()
  const root = isRoot(me)
  const load = useCallback(() => request<Page<Bed>>('/beds?size=100').then(p => setBeds(p.content)).catch(e => setError(String(e.message))), [request])
  useEffect(() => { void load() }, [load])
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget)
    if (editing?.status === 'OCCUPIED') data.set('status', 'OCCUPIED')
    try {
      await request(editing ? `/beds/${editing.id}` : '/beds', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ visibleCode: data.get('code'), sector: data.get('sector'), room: data.get('room'), status: data.get('status'), version: editing?.version }) })
      event.currentTarget.reset(); setEditing(undefined); await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar la cama') }
  }
  async function rotate(id: string) { if (confirm('¿Rotar el QR? El anterior quedará inválido.')) { await request(`/beds/${id}/qr-rotations`, { method: 'POST' }); await load() } }
  async function downloadQr(bed: Bed) {
    try { await download(`/beds/${bed.id}/qr.svg`, `hospital-ar-${bed.visibleCode}.svg`) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible descargar el QR') }
  }
  return <CCard><CCardBody><h1>Camas</h1>{error && <p className="text-danger">{error}</p>}
    {root && <CForm key={editing?.id ?? 'new'} className="row g-2 mb-4" onSubmit={e => void create(e)}><div className="col"><CFormLabel>Código</CFormLabel><CFormInput name="code" required defaultValue={editing?.visibleCode} /></div><div className="col"><CFormLabel>Sector</CFormLabel><CFormInput name="sector" required defaultValue={editing?.sector} /></div><div className="col"><CFormLabel>Habitación</CFormLabel><CFormInput name="room" required defaultValue={editing?.room} /></div><div className="col"><CFormLabel>Estado</CFormLabel><CFormSelect name="status" defaultValue={editing?.status ?? 'AVAILABLE'}><option value="AVAILABLE">Disponible</option><option value="OUT_OF_SERVICE">Fuera de servicio</option><option value="DISABLED">Deshabilitada</option></CFormSelect></div><div className="col-auto align-self-end"><CButton type="submit">{editing ? 'Guardar' : 'Crear cama'}</CButton>{editing && <CButton type="button" color="secondary" className="ms-2" onClick={() => setEditing(undefined)}>Cancelar</CButton>}</div></CForm>}
    <CTable responsive striped><CTableHead><CTableRow><CTableHeaderCell>Código</CTableHeaderCell><CTableHeaderCell>Ubicación</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell><CTableHeaderCell>QR / acciones</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{beds.map(b => <CTableRow key={b.id}><CTableDataCell>{b.visibleCode}</CTableDataCell><CTableDataCell>{b.sector} / {b.room}</CTableDataCell><CTableDataCell>{b.status}</CTableDataCell><CTableDataCell><CButton size="sm" color="info" variant="outline" onClick={() => void downloadQr(b)}>Descargar SVG</CButton>{root && <><CButton size="sm" className="ms-2" variant="outline" onClick={() => setEditing(b)}>Editar</CButton><CButton size="sm" color="warning" className="ms-2" onClick={() => void rotate(b.id)}>Rotar</CButton></>}</CTableDataCell></CTableRow>)}</CTableBody></CTable>
  </CCardBody></CCard>
}
