import { CButton, CCard, CCardBody } from '@coreui/react'
import { clinicalLists, vitalSignLabels } from '../../shared/utils/clinical'
import type { ClinicalHistory, VitalSigns } from '../../types'
import { VitalSignsEditor } from './VitalSignsEditor'

type RecordOverviewProps = {
  record: ClinicalHistory
  busy: string
  loading: boolean
  canExport: boolean
  canEditVitalSigns: boolean
  onExport: (share: boolean) => void
  onReload: () => void
  onSaveVitalSigns: (values: VitalSigns) => void
}

/** Datos del paciente, signos vitales y listas clínicas. */
export function RecordOverview({
  record,
  busy,
  loading,
  canExport,
  canEditVitalSigns,
  onExport,
  onReload,
  onSaveVitalSigns,
}: RecordOverviewProps) {
  // Las listas que el perfil no puede ver (como los estudios para enfermería) no llegan del backend.
  const sections = clinicalLists
    .filter(({ key }) => record[key])
    .map(({ key, label }) => ({ title: label, values: record[key] ?? [] }))

  return (
    <CCard className="record-overview">
      <CCardBody>
        <div className="record-heading">
          <div>
            <p className="eyebrow">Ficha del paciente</p>
            <h2>{record.displayName}</h2>
            <p>
              Documento {record.fictionalDocument} · {record.birthDate} · {record.sex}
            </p>
          </div>
          <div className="record-actions">
            {canExport && (
              <>
                <CButton color="primary" disabled={!!busy} onClick={() => onExport(false)}>
                  Descargar PDF
                </CButton>
                <CButton color="primary" variant="outline" disabled={!!busy} onClick={() => onExport(true)}>
                  Compartir PDF
                </CButton>
              </>
            )}
            <CButton color="secondary" variant="outline" disabled={!!busy || loading} onClick={onReload}>
              Actualizar
            </CButton>
          </div>
        </div>
        <h3>Motivo de internación</h3>
        <p className="record-text">{record.admissionReason}</p>
        <dl className="clinical-details">
          {Object.entries(vitalSignLabels).map(([key, label]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{record.vitalSigns[key] || 'Sin registro'}</dd>
            </div>
          ))}
        </dl>
        {canEditVitalSigns && (
          <VitalSignsEditor
            record={record}
            disabled={!!busy || loading}
            saving={busy === 'vitals'}
            onSave={onSaveVitalSigns}
          />
        )}
        <div className="record-summary-grid">
          {sections.map(section => (
            <section key={section.title}>
              <h3>{section.title}</h3>
              {section.values.length ? (
                <ul>
                  {section.values.map((value, index) => (
                    <li key={index}>{value}</li>
                  ))}
                </ul>
              ) : (
                <p>Sin datos registrados.</p>
              )}
            </section>
          ))}
        </div>
      </CCardBody>
    </CCard>
  )
}
