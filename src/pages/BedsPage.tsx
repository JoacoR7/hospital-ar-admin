import { CForm, CFormInput, CFormLabel, CFormSelect, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { CrudFormActions, CrudView, type CrudMode } from '../components/CrudView'
import { RowActionsMenu } from '../components/RowActionsMenu'
import { useApi } from '../services/api'
import type { Bed, Me, Page } from '../types'
import { isRoot } from '../authorization'

export function BedsPage() {
  const { me } = useOutletContext<{ me: Me }>()
  const { request, download } = useApi()
  const [beds, setBeds] = useState<Bed[]>([])
  const [error, setError] = useState('')
  const [mode, setMode] = useState<CrudMode>('list')
  const [editing, setEditing] = useState<Bed>()
  const [busy, setBusy] = useState(false)
  const root = isRoot(me)
  const load = useCallback(() => request<Page<Bed>>('/beds?size=100').then(page => setBeds(page.content)).catch(failure => setError(String(failure.message))), [request])
  useEffect(() => { void load() }, [load])

  function openCreate() { setEditing(undefined); setError(''); setMode('create') }
  function openEdit(bed: Bed) { setEditing(bed); setError(''); setMode('edit') }
  function backToList() { setEditing(undefined); setError(''); setMode('list') }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (editing?.status === 'OCCUPIED') data.set('status', 'OCCUPIED')
    setError('')
    setBusy(true)
    try {
      await request(editing ? `/beds/${editing.id}` : '/beds', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({
        visibleCode: data.get('code'), sector: data.get('sector'), room: data.get('room'),
        status: data.get('status'), version: editing?.version,
      }) })
      await load()
      setEditing(undefined)
      setMode('list')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible guardar la cama') }
    finally { setBusy(false) }
  }

  async function rotate(id: string) {
    if (!confirm('¿Rotar el QR? El anterior quedará inválido.')) return
    try { setError(''); await request(`/beds/${id}/qr-rotations`, { method: 'POST' }); await load() }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible rotar el QR') }
  }

  async function downloadQr(bed: Bed) {
    try { setError(''); await download(`/beds/${bed.id}/qr.svg`, `hospital-ar-${bed.visibleCode}.svg`) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible descargar el QR') }
  }

  async function deleteBed(bed: Bed) {
    if (!confirm(`¿Eliminar la cama ${bed.visibleCode}? Dejará de aparecer en el panel y su QR dejará de funcionar.`)) return
    try {
      setError('')
      await request<void>(`/beds/${bed.id}?version=${bed.version}`, { method: 'DELETE' })
      await load()
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible eliminar la cama') }
  }

  return <CrudView title="Camas" singular="cama" mode={mode} onCreate={root ? openCreate : undefined} onBack={backToList} description={mode === 'list' ? 'Gestioná la ubicación, el estado y los códigos QR de las camas.' : undefined} error={error}>
    {mode === 'list' ? <CTable responsive striped><CTableHead><CTableRow><CTableHeaderCell>Acciones</CTableHeaderCell><CTableHeaderCell>Código</CTableHeaderCell><CTableHeaderCell>Ubicación</CTableHeaderCell><CTableHeaderCell>Estado</CTableHeaderCell></CTableRow></CTableHead><CTableBody>{beds.map(bed => <CTableRow key={bed.id}><CTableDataCell><RowActionsMenu itemLabel={`cama ${bed.visibleCode}`} actions={[
      { label: 'Descargar QR', onClick: () => void downloadQr(bed) },
      ...(root ? [
        { label: 'Editar', onClick: () => openEdit(bed) },
        { label: 'Rotar QR', onClick: () => void rotate(bed.id), tone: 'warning' as const },
        { label: 'Eliminar', onClick: () => void deleteBed(bed), tone: 'danger' as const },
      ] : []),
    ]} /></CTableDataCell><CTableDataCell>{bed.visibleCode}</CTableDataCell><CTableDataCell>{bed.sector} / {bed.room}</CTableDataCell><CTableDataCell>{bed.status}</CTableDataCell></CTableRow>)}</CTableBody></CTable>
      : root && <CForm key={editing?.id ?? 'new'} className="crud-form" onSubmit={event => void save(event)}>
        <div className="crud-form-intro"><h2>Datos de la cama</h2><p>Completá el código visible y la ubicación para identificarla en el panel.</p></div>
        <div className="crud-field-grid">
          <div><CFormLabel htmlFor="bed-code">Código</CFormLabel><CFormInput id="bed-code" name="code" required maxLength={40} defaultValue={editing?.visibleCode} /></div>
          <div><CFormLabel htmlFor="bed-sector">Sector</CFormLabel><CFormInput id="bed-sector" name="sector" required maxLength={80} defaultValue={editing?.sector} /></div>
          <div><CFormLabel htmlFor="bed-room">Habitación</CFormLabel><CFormInput id="bed-room" name="room" required maxLength={80} defaultValue={editing?.room} /></div>
          <div><CFormLabel htmlFor="bed-status">Estado</CFormLabel><CFormSelect id="bed-status" name="status" defaultValue={editing?.status ?? 'AVAILABLE'} disabled={editing?.status === 'OCCUPIED'}><option value="AVAILABLE">Disponible</option><option value="OUT_OF_SERVICE">Fuera de servicio</option><option value="DISABLED">Deshabilitada</option>{editing?.status === 'OCCUPIED' && <option value="OCCUPIED">Ocupada</option>}</CFormSelect></div>
        </div>
        {editing?.status === 'OCCUPIED' && <p className="crud-form-note">Para cambiar el estado de una cama ocupada, finalizá primero su asignación.</p>}
        <CrudFormActions mode={mode} busy={busy} onCancel={backToList} />
      </CForm>}
  </CrudView>
}
