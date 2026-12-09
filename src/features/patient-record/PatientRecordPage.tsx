import { Link, useParams } from 'react-router-dom'
import { can } from '../../auth/authorization'
import { useMe } from '../../auth/useMe'
import { PageHeader } from '../../shared/components/PageHeader'
import { DocumentPreviewModal } from './DocumentPreviewModal'
import { DocumentsPanel } from './DocumentsPanel'
import { HistoryPanel } from './HistoryPanel'
import { RecordOverview } from './RecordOverview'
import { usePatientRecord } from './usePatientRecord'

export function PatientRecordPage() {
  const { patientId } = useParams() as { patientId: string }
  const me = useMe()
  const medical = can(me, 'STUDY_READ')
  const {
    record,
    error,
    notice,
    loading,
    busy,
    preview,
    reload,
    closePreview,
    uploadDocument,
    addEntry,
    saveVitalSigns,
    openDocument,
    downloadDocument,
    exportPdf,
  } = usePatientRecord(patientId)

  return (
    <>
      <PageHeader
        icon="patients"
        title={medical ? 'Historia clínica y archivos' : 'Ficha y cuidados'}
        description={
          medical
            ? 'Toda la información y los documentos del paciente en un mismo lugar.'
            : 'Información para el cuidado del paciente, signos vitales y notas de enfermería.'
        }
      >
        <Link className="btn btn-outline-primary" to="/patients">
          Volver a pacientes
        </Link>
      </PageHeader>
      {error && (
        <p className="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="alert alert-success" role="status">
          {notice}
        </p>
      )}
      {loading && !record && <p role="status">Cargando historia clínica…</p>}
      {record && (
        <>
          <RecordOverview
            record={record}
            busy={busy}
            loading={loading}
            canExport={can(me, 'CLINICAL_HISTORY_EXPORT')}
            canEditVitalSigns={can(me, 'VITAL_SIGNS_WRITE')}
            onExport={share => void exportPdf(share)}
            onReload={() => void reload()}
            onSaveVitalSigns={values => void saveVitalSigns(values)}
          />
          <div className="record-columns">
            <HistoryPanel
              entries={record.entries}
              medical={medical}
              busy={busy}
              onAdd={(entry, onSaved) => void addEntry(entry, onSaved)}
            />
            <DocumentsPanel
              documents={record.documents}
              medical={medical}
              canUpload={can(me, 'PATIENT_DOCUMENT_WRITE')}
              busy={busy}
              onUpload={(data, onSaved) => void uploadDocument(data, onSaved)}
              onOpen={document => void openDocument(document)}
              onDownload={downloadDocument}
            />
          </div>
        </>
      )}
      <DocumentPreviewModal preview={preview} onClose={closePreview} />
    </>
  )
}
