import { CModal, CModalBody, CModalHeader, CModalTitle } from '@coreui/react'
import type { DocumentPreview } from './usePatientRecord'

/** Visor de archivos: imágenes, texto plano y, para el resto (PDF), el visor del navegador. */
export function DocumentPreviewModal({ preview, onClose }: { preview?: DocumentPreview; onClose: () => void }) {
  return (
    <CModal visible={!!preview} onClose={onClose} size="xl" alignment="center">
      <CModalHeader>
        <CModalTitle>{preview?.name}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        {preview?.type.startsWith('image/') ? (
          <img className="document-image" src={preview.url} alt={preview.name} />
        ) : preview?.type === 'text/plain' ? (
          <pre className="document-text">{preview.text}</pre>
        ) : (
          preview && <iframe className="document-pdf" title={preview.name} src={preview.url} />
        )}
      </CModalBody>
    </CModal>
  )
}
