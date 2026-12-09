import { CButton, CCard, CCardBody, CFormInput, CFormLabel, CFormSelect, CFormTextarea, CModal, CModalBody, CModalHeader, CModalTitle } from '@coreui/react'
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { useApi } from '../api/client'
import type { ClinicalHistory, Me, PatientDocument, DocumentCategory } from '../types'
import { can } from '../auth/authorization'
import { PageHeader } from '../shared/components/PageHeader'

const categories: Record<DocumentCategory,string> = { STUDY: 'Estudio', CLINICAL_HISTORY: 'Historia clínica', OTHER: 'Otro archivo' }
const date = (value: string) => new Date(value).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour12: false })
const failure = (error: unknown) => error instanceof Error ? error.message : 'No se pudo completar la operación'
const vitalLabels: Record<string,string> = { heartRate: 'Frecuencia cardíaca', bloodPressure: 'Presión arterial', temperature: 'Temperatura', oxygenSaturation: 'Saturación de oxígeno', respiratoryRate: 'Frecuencia respiratoria' }
type Preview = { url: string; name: string; type: string; text?: string }

export function PatientRecordPage() {
  const { patientId } = useParams()
  const { me } = useOutletContext<{ me: Me }>()
  const medical = can(me, 'STUDY_READ')
  const { request, upload, file, download } = useApi()
  const [record, setRecord] = useState<ClinicalHistory>()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [preview, setPreview] = useState<Preview>()
  const epoch = useRef(0)
  const url = useRef('')
  const load = useCallback(async () => {
    const current = ++epoch.current
    setLoading(true)
    try {
      const data = await request<ClinicalHistory>(`/patients/${patientId}/clinical-history`)
      if (current === epoch.current) setRecord(data)
    } catch (e) { if (current === epoch.current) setError(failure(e)) }
    finally { if (current === epoch.current) setLoading(false) }
  }, [patientId, request])
  const closePreview = useCallback(() => {
    if (url.current) URL.revokeObjectURL(url.current)
    url.current = ''; setPreview(undefined)
  }, [])
  useEffect(() => { setRecord(undefined); setError(''); closePreview(); void load(); return () => { epoch.current++ } }, [load, closePreview])
  useEffect(() => () => { if (url.current) URL.revokeObjectURL(url.current) }, [])

  async function attach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const selected = data.get('file')
    if (!(selected instanceof File) || !selected.size) { setError('Seleccioná un archivo.'); return }
    if (selected.size > 10 * 1024 * 1024) { setError('El archivo supera los 10 MB.'); return }
    setBusy('upload'); setError(''); setNotice('')
    try {
      await upload(`/patients/${patientId}/documents`, data)
      form.reset(); await load(); setNotice('Archivo guardado y disponible para este paciente.')
    } catch (e) { setError(failure(e)) }
    finally { setBusy('') }
  }
  async function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget; const data = new FormData(form)
    const occurredAt = String(data.get('occurredAt') ?? '')
    setBusy('entry'); setError(''); setNotice('')
    try {
      await request(`/patients/${patientId}/clinical-history/entries`, { method: 'POST', body: JSON.stringify({
        title: data.get('title'), body: data.get('body'), occurredAt: occurredAt ? new Date(occurredAt).toISOString() : null,
      }) })
      form.reset(); await load(); setNotice('Entrada incorporada a la historia clínica.')
    } catch (e) { setError(failure(e)) }
    finally { setBusy('') }
  }
  async function saveVitalSigns(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!record) return
    const data = new FormData(event.currentTarget)
    const values = Object.fromEntries(Object.keys(vitalLabels).map(key => [key, String(data.get(key) ?? '')]))
    setBusy('vitals'); setError(''); setNotice('')
    try {
      await request(`/patients/${patientId}/vital-signs`, { method: 'PUT', body: JSON.stringify({ ...values, version: record.version }) })
      setNotice('Signos vitales actualizados.')
    } catch (e) { setError(failure(e)) }
    finally { await load(); setBusy('') }
  }
  async function openDocument(document: PatientDocument) {
    setBusy(document.id); setError('')
    try {
      const blob = await file(`/patients/${patientId}/documents/${document.id}/content`)
      closePreview(); url.current = URL.createObjectURL(blob)
      setPreview({ url: url.current, name: document.fileName, type: document.mediaType,
        text: document.mediaType === 'text/plain' ? await blob.text() : undefined })
    } catch (e) { setError(failure(e)) }
    finally { setBusy('') }
  }
  async function exportPdf(share: boolean) {
    setBusy('pdf'); setError(''); setNotice('')
    try {
      const blob = await file(`/patients/${patientId}/clinical-history.pdf`)
      const filename = `historia-clinica-${record?.fictionalDocument ?? patientId}.pdf`.replace(/[\\/:*?"<>|]/g, '-')
      const pdf = new File([blob], filename, { type: 'application/pdf' })
      if (share && typeof navigator.share === 'function' && navigator.canShare?.({ files: [pdf] })) {
        try { await navigator.share({ files: [pdf], title: 'Historia clínica' }); return }
        catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return }
      }
      {
        const objectUrl = URL.createObjectURL(blob); const anchor = document.createElement('a')
        anchor.href = objectUrl; anchor.download = filename; anchor.click()
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
        setNotice(share ? 'PDF descargado. Podés adjuntarlo para compartirlo.' : 'Historia clínica descargada en PDF.')
      }
    } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError(failure(e)) }
    finally { setBusy('') }
  }
  const sections = record ? [
    { title: 'Patologías de base', values: record.baseConditions }, { title: 'Evolución diaria', values: record.dailyEvolution },
    { title: 'Tratamiento actual', values: record.currentTreatment }, { title: 'Indicaciones', values: record.indications },
    ...(record.positiveStudies ? [{ title: 'Estudios positivos', values: record.positiveStudies }] : []),
  ] : []
  return <>
    <PageHeader icon="patients" title={medical ? 'Historia clínica y archivos' : 'Ficha y cuidados'} description={medical ? 'Toda la información y los documentos del paciente en un mismo lugar.' : 'Información para el cuidado del paciente, signos vitales y notas de enfermería.'}>
      <Link className="btn btn-outline-primary" to="/patients">Volver a pacientes</Link>
    </PageHeader>
    {error && <p className="alert alert-danger" role="alert">{error}</p>}
    {notice && <p className="alert alert-success" role="status">{notice}</p>}
    {loading && !record && <p role="status">Cargando historia clínica…</p>}
    {record && <>
      <CCard className="record-overview"><CCardBody>
        <div className="record-heading"><div><p className="eyebrow">Ficha del paciente</p><h2>{record.displayName}</h2>
          <p>Documento {record.fictionalDocument} · {record.birthDate} · {record.sex}</p></div>
          <div className="record-actions">{can(me, 'CLINICAL_HISTORY_EXPORT') && <><CButton color="primary" disabled={!!busy} onClick={() => void exportPdf(false)}>Descargar PDF</CButton>
            <CButton color="primary" variant="outline" disabled={!!busy} onClick={() => void exportPdf(true)}>Compartir PDF</CButton></>}
            <CButton color="secondary" variant="outline" disabled={!!busy || loading} onClick={() => void load()}>Actualizar</CButton></div></div>
        <h3>Motivo de internación</h3><p className="record-text">{record.admissionReason}</p>
        <dl className="clinical-details">{Object.entries(vitalLabels).map(([key,label]) => <div key={key}><dt>{label}</dt><dd>{record.vitalSigns[key] || 'Sin registro'}</dd></div>)}</dl>
        {can(me, 'VITAL_SIGNS_WRITE') && <details className="vital-signs-editor"><summary>Actualizar signos vitales</summary>
          <form key={record.version} className="record-form" onSubmit={e => void saveVitalSigns(e)}>
            {Object.entries(vitalLabels).map(([key,label]) => <div key={key}><CFormLabel htmlFor={`vital-${key}`}>{label}</CFormLabel><CFormInput id={`vital-${key}`} name={key} maxLength={40} defaultValue={record.vitalSigns[key]} /></div>)}
            <CButton color="primary" type="submit" disabled={!!busy || loading}>{busy === 'vitals' ? 'Guardando…' : 'Guardar signos vitales'}</CButton>
          </form></details>}
        <div className="record-summary-grid">{sections.map(section => <section key={section.title}><h3>{section.title}</h3>
          {section.values.length ? <ul>{section.values.map((value,index) => <li key={index}>{value}</li>)}</ul> : <p>Sin datos registrados.</p>}</section>)}</div>
      </CCardBody></CCard>
      <div className="record-columns"><CCard><CCardBody><h2>{medical ? 'Registro de historia clínica' : 'Notas de enfermería'}</h2><p className="record-muted">Las entradas se conservan con su fecha y autor.</p>
        <form className="record-form" onSubmit={e => void addEntry(e)}>
          <div><CFormLabel htmlFor="entry-title">Título</CFormLabel><CFormInput id="entry-title" name="title" required maxLength={160} placeholder="Ej. Evolución de la mañana" /></div>
          <div><CFormLabel htmlFor="entry-date">Fecha y hora (opcional)</CFormLabel><CFormInput id="entry-date" name="occurredAt" type="datetime-local" /></div>
          <div><CFormLabel htmlFor="entry-body">{medical ? 'Registro clínico' : 'Nota de enfermería'}</CFormLabel><CFormTextarea id="entry-body" name="body" rows={5} required maxLength={20000} /></div>
          <CButton color="primary" type="submit" disabled={!!busy}>{busy === 'entry' ? 'Guardando…' : 'Agregar entrada'}</CButton>
        </form>
        <div className="history-timeline">{!record.entries.length && <p className="record-muted">Todavía no hay entradas adicionales.</p>}
          {record.entries.map(entry => <article key={entry.id}><h3>{entry.title}</h3><p className="record-muted">{date(entry.occurredAt)} · {entry.authorName} · {entry.entryType === 'NURSING' ? 'Enfermería' : 'Médica'}</p><p className="record-text">{entry.body}</p></article>)}</div>
      </CCardBody></CCard>
      <CCard><CCardBody><h2>Archivos del paciente</h2><p className="record-muted">{medical ? 'Estudios, imágenes y documentos de historia clínica.' : 'Archivos generales disponibles para enfermería.'}</p>
        {can(me, 'PATIENT_DOCUMENT_WRITE') && <form className="record-form" onSubmit={e => void attach(e)}>
          <div><CFormLabel htmlFor="document-file">Archivo</CFormLabel><CFormInput id="document-file" name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.txt" /><small>PDF, JPG, PNG o TXT. Máximo 10 MB por archivo.</small></div>
          <div><CFormLabel htmlFor="document-category">Tipo de documento</CFormLabel><CFormSelect id="document-category" name="category">{Object.entries(categories).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</CFormSelect></div>
          <div><CFormLabel htmlFor="document-description">Descripción (opcional)</CFormLabel><CFormTextarea id="document-description" name="description" maxLength={1000} rows={2} /></div>
          <CButton type="submit" color="primary" disabled={!!busy}>{busy === 'upload' ? 'Subiendo…' : 'Subir archivo'}</CButton>
        </form>}
        <div className="record-documents">{!record.documents.length && <p className="record-muted">Todavía no hay archivos adjuntos.</p>}
          {record.documents.map(document => <article key={document.id}><div><span className="document-category">{categories[document.category]}</span><h3>{document.fileName}</h3>
            <p className="record-muted">{date(document.createdAt)} · {(document.sizeBytes / 1024).toFixed(1)} KB · {document.uploadedByName}</p>
            {document.description && <p className="record-text">{document.description}</p>}</div>
            <div className="record-actions"><CButton size="sm" color="primary" disabled={!!busy} onClick={() => void openDocument(document)}>Ver archivo</CButton>
              <CButton size="sm" color="primary" variant="outline" disabled={!!busy} onClick={() => { void download(`/patients/${patientId}/documents/${document.id}/content?download=true`, document.fileName).catch(e => setError(failure(e))) }}>Descargar</CButton></div>
          </article>)}</div>
      </CCardBody></CCard></div>
    </>}
    <CModal visible={!!preview} onClose={closePreview} size="xl" alignment="center"><CModalHeader><CModalTitle>{preview?.name}</CModalTitle></CModalHeader>
      <CModalBody>{preview?.type.startsWith('image/') ? <img className="document-image" src={preview.url} alt={preview.name} />
        : preview?.type === 'text/plain' ? <pre className="document-text">{preview.text}</pre>
        : preview && <iframe className="document-pdf" title={preview.name} src={preview.url} />}</CModalBody>
    </CModal>
  </>
}
