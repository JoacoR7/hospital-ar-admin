import { useCallback, useEffect, useRef, useState } from 'react'
import { useClinicalHistoryApi } from '../../api/clinicalHistory'
import { errorMessage } from '../../shared/utils/errors'
import { saveBlob } from '../../shared/utils/files'
import type { ClinicalHistory, NewHistoryEntry, PatientDocument, VitalSigns } from '../../types'

const fallbackError = 'No se pudo completar la operación'
const maxDocumentSize = 10 * 1024 * 1024
const failure = (error: unknown) => errorMessage(error, fallbackError)
const isAbort = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

/** Un archivo abierto en el visor. `text` sólo está presente en los archivos de texto. */
export type DocumentPreview = { url: string; name: string; type: string; text?: string }

/**
 * Estado y acciones de la historia clínica de un paciente.
 *
 * No usa `useAsync` por dos diferencias: descarta las respuestas que llegan después de cambiar de paciente, y una
 * recarga no borra el error de la acción que la provocó. `busy` indica la acción en curso (`upload`, `entry`, `vitals`,
 * `pdf` o el id del archivo que se está abriendo); mientras hay una, los botones se deshabilitan.
 */
export function usePatientRecord(patientId: string) {
  const api = useClinicalHistoryApi()
  const [record, setRecord] = useState<ClinicalHistory>()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [preview, setPreview] = useState<DocumentPreview>()
  const epoch = useRef(0)
  const previewUrl = useRef('')

  const load = useCallback(async () => {
    const current = ++epoch.current
    setLoading(true)
    try {
      const data = await api.get(patientId)
      if (current === epoch.current) setRecord(data)
    } catch (e) {
      if (current === epoch.current) setError(failure(e))
    } finally {
      if (current === epoch.current) setLoading(false)
    }
  }, [patientId, api])

  const closePreview = useCallback(() => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    previewUrl.current = ''
    setPreview(undefined)
  }, [])

  // Al cambiar de paciente se descarta la ficha anterior y se carga la nueva.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecord(undefined)
    setError('')
    closePreview()
    void load()
    return () => {
      // epoch no apunta al DOM: es un contador, y se quiere incrementar su valor vigente para invalidar la carga en curso.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      epoch.current++
    }
  }, [load, closePreview])
  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    },
    [],
  )

  /** Sube el archivo de `data` (campos `file`, `category` y `description`). `onSaved` se ejecuta al guardarlo. */
  async function uploadDocument(data: FormData, onSaved: () => void) {
    const selected = data.get('file')
    if (!(selected instanceof File) || !selected.size) {
      setError('Seleccioná un archivo.')
      return
    }
    if (selected.size > maxDocumentSize) {
      setError('El archivo supera los 10 MB.')
      return
    }
    setBusy('upload')
    setError('')
    setNotice('')
    try {
      await api.uploadDocument(patientId, data)
      onSaved()
      await load()
      setNotice('Archivo guardado y disponible para este paciente.')
    } catch (e) {
      setError(failure(e))
    } finally {
      setBusy('')
    }
  }

  async function addEntry(entry: NewHistoryEntry, onSaved: () => void) {
    setBusy('entry')
    setError('')
    setNotice('')
    try {
      await api.addEntry(patientId, entry)
      onSaved()
      await load()
      setNotice('Entrada incorporada a la historia clínica.')
    } catch (e) {
      setError(failure(e))
    } finally {
      setBusy('')
    }
  }

  /** Guarda los signos vitales y recarga la ficha aunque falle, para mostrar los valores vigentes. */
  async function saveVitalSigns(values: VitalSigns) {
    if (!record) return
    setBusy('vitals')
    setError('')
    setNotice('')
    try {
      await api.updateVitalSigns(patientId, values, record.version)
      setNotice('Signos vitales actualizados.')
    } catch (e) {
      setError(failure(e))
    } finally {
      await load()
      setBusy('')
    }
  }

  async function openDocument(document: PatientDocument) {
    setBusy(document.id)
    setError('')
    try {
      const blob = await api.documentContent(patientId, document.id)
      closePreview()
      previewUrl.current = URL.createObjectURL(blob)
      setPreview({
        url: previewUrl.current,
        name: document.fileName,
        type: document.mediaType,
        text: document.mediaType === 'text/plain' ? await blob.text() : undefined,
      })
    } catch (e) {
      setError(failure(e))
    } finally {
      setBusy('')
    }
  }

  function downloadDocument(document: PatientDocument) {
    api.downloadDocument(patientId, document).catch(e => setError(failure(e)))
  }

  /** Descarga la historia en PDF. Con `share`, primero intenta compartirla con la función del navegador. */
  async function exportPdf(share: boolean) {
    setBusy('pdf')
    setError('')
    setNotice('')
    try {
      const blob = await api.pdf(patientId)
      const filename = `historia-clinica-${record?.fictionalDocument ?? patientId}.pdf`.replace(/[\\/:*?"<>|]/g, '-')
      const pdf = new File([blob], filename, { type: 'application/pdf' })
      if (share && typeof navigator.share === 'function' && navigator.canShare?.({ files: [pdf] })) {
        try {
          await navigator.share({ files: [pdf], title: 'Historia clínica' })
          return
        } catch (e) {
          if (isAbort(e)) return
        }
      }
      saveBlob(blob, filename)
      setNotice(share ? 'PDF descargado. Podés adjuntarlo para compartirlo.' : 'Historia clínica descargada en PDF.')
    } catch (e) {
      if (!isAbort(e)) setError(failure(e))
    } finally {
      setBusy('')
    }
  }

  return {
    record,
    error,
    notice,
    loading,
    busy,
    preview,
    reload: load,
    closePreview,
    uploadDocument,
    addEntry,
    saveVitalSigns,
    openDocument,
    downloadDocument,
    exportPdf,
  }
}
