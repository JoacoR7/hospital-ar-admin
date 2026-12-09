import { CButton, CCard, CCardBody, CFormInput, CFormLabel, CFormSelect, CFormTextarea } from '@coreui/react'
import type { FormEvent } from 'react'
import { formatClinicalDateTime } from '../../shared/utils/format'
import type { DocumentCategory, PatientDocument } from '../../types'

const categories: Record<DocumentCategory, string> = {
  STUDY: 'Estudio',
  CLINICAL_HISTORY: 'Historia clínica',
  OTHER: 'Otro archivo',
}

type DocumentsPanelProps = {
  documents: PatientDocument[]
  /** Perfil médico: ve estudios y documentos clínicos. Si no, sólo archivos generales. */
  medical: boolean
  canUpload: boolean
  busy: string
  onUpload: (data: FormData, onSaved: () => void) => void
  onOpen: (document: PatientDocument) => void
  onDownload: (document: PatientDocument) => void
}

/** Formulario para adjuntar archivos y la lista de archivos del paciente. */
export function DocumentsPanel({
  documents,
  medical,
  canUpload,
  busy,
  onUpload,
  onOpen,
  onDownload,
}: DocumentsPanelProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    onUpload(new FormData(form), () => form.reset())
  }

  return (
    <CCard>
      <CCardBody>
        <h2>Archivos del paciente</h2>
        <p className="record-muted">
          {medical
            ? 'Estudios, imágenes y documentos de historia clínica.'
            : 'Archivos generales disponibles para enfermería.'}
        </p>
        {canUpload && (
          <form className="record-form" onSubmit={submit}>
            <div>
              <CFormLabel htmlFor="document-file">Archivo</CFormLabel>
              <CFormInput id="document-file" name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.txt" />
              <small>PDF, JPG, PNG o TXT. Máximo 10 MB por archivo.</small>
            </div>
            <div>
              <CFormLabel htmlFor="document-category">Tipo de documento</CFormLabel>
              <CFormSelect id="document-category" name="category">
                {Object.entries(categories).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div>
              <CFormLabel htmlFor="document-description">Descripción (opcional)</CFormLabel>
              <CFormTextarea id="document-description" name="description" maxLength={1000} rows={2} />
            </div>
            <CButton type="submit" color="primary" disabled={!!busy}>
              {busy === 'upload' ? 'Subiendo…' : 'Subir archivo'}
            </CButton>
          </form>
        )}
        <div className="record-documents">
          {!documents.length && <p className="record-muted">Todavía no hay archivos adjuntos.</p>}
          {documents.map(document => (
            <article key={document.id}>
              <div>
                <span className="document-category">{categories[document.category]}</span>
                <h3>{document.fileName}</h3>
                <p className="record-muted">
                  {formatClinicalDateTime(document.createdAt)} · {(document.sizeBytes / 1024).toFixed(1)} KB ·{' '}
                  {document.uploadedByName}
                </p>
                {document.description && <p className="record-text">{document.description}</p>}
              </div>
              <div className="record-actions">
                <CButton size="sm" color="primary" disabled={!!busy} onClick={() => onOpen(document)}>
                  Ver archivo
                </CButton>
                <CButton
                  size="sm"
                  color="primary"
                  variant="outline"
                  disabled={!!busy}
                  onClick={() => onDownload(document)}
                >
                  Descargar
                </CButton>
              </div>
            </article>
          ))}
        </div>
      </CCardBody>
    </CCard>
  )
}
