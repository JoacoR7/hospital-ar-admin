import { useState } from 'react'
import { useBedsApi } from '../../api/beds'
import { useAsync } from '../../shared/hooks/useAsync'
import { errorMessage } from '../../shared/utils/errors'
import type { Bed, BedInput } from '../../types'

/** Estado y acciones de la pantalla de camas. Los errores de la carga y de las acciones se muestran en `error`. */
export function useBeds() {
  const api = useBedsApi()
  const { data: beds = [], error, setError, loading, reload } = useAsync(api.list, 'No fue posible cargar las camas')
  const [saving, setSaving] = useState(false)

  /** Crea o modifica la cama. `onSaved` se ejecuta al guardar, antes de recargar la lista. */
  async function save(input: BedInput, id: string | undefined, onSaved: () => void) {
    setError('')
    setSaving(true)
    try {
      await api.save(input, id)
      onSaved()
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible guardar la cama'))
    } finally {
      setSaving(false)
    }
  }

  async function rotateQr(bed: Bed) {
    setError('')
    try {
      await api.rotateQr(bed.id)
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible rotar el QR'))
    }
  }

  async function downloadQr(bed: Bed) {
    try {
      await api.downloadQr(bed)
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible descargar el QR'))
    }
  }

  /** Muestra el QR en otra pestaña. La pestaña se abre antes de pedirlo para que el navegador no la bloquee. */
  async function openQr(bed: Bed) {
    setError('')
    const tab = window.open('about:blank', '_blank')
    if (!tab) {
      setError('Permití abrir pestañas emergentes para ver el QR.')
      return
    }
    tab.opener = null
    tab.document.title = `QR ${bed.visibleCode}`
    tab.document.body.textContent = 'Cargando QR…'
    try {
      const qr = await api.qrImage(bed.id)
      if (tab.closed) return
      const objectUrl = URL.createObjectURL(qr)
      tab.location.replace(objectUrl)
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
    } catch (failure) {
      tab.close()
      setError(errorMessage(failure, 'No fue posible abrir el QR'))
    }
  }

  return { beds, error, loading, saving, save, rotateQr, downloadQr, openQr }
}
