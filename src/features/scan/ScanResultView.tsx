import { Icon } from '../../shared/components/Icon'
import { StatusBadge } from '../../shared/components/StatusBadge'
import { clinicalLists, vitalSignLabels } from '../../shared/utils/clinical'
import { formatDateTime } from '../../shared/utils/format'
import type { ScanPatient, ScanResult } from '../../types'

/** La cama encontrada y, si está ocupada, el resumen clínico de su paciente. */
export function ScanResultView({ result }: { result: ScanResult }) {
  return (
    <section className="scan-result" aria-label="Resultado de la consulta" aria-live="polite">
      <div className="scan-bed-heading">
        <div>
          <span className="eyebrow">Cama encontrada</span>
          <h2>{result.bed.visibleCode}</h2>
          <p>
            {result.bed.sector} · Habitación {result.bed.room}
          </p>
        </div>
        <StatusBadge status={result.outcome} />
      </div>
      {result.patient ? (
        <ScanPatientSummary patient={result.patient} />
      ) : (
        <p className="inline-notice">Esta cama no tiene un paciente asignado.</p>
      )}
      <p className="scan-timestamp">Consultado el {formatDateTime(result.scannedAt)}</p>
    </section>
  )
}

function ScanPatientSummary({ patient }: { patient: ScanPatient }) {
  return (
    <>
      <div className="scan-patient">
        <span className="module-icon module-icon--teal">
          <Icon name="patients" />
        </span>
        <div>
          <h3>{patient.displayName}</h3>
          <p>
            {patient.age} años · {patient.sex}
          </p>
        </div>
      </div>
      <dl className="clinical-details">
        <div>
          <dt>Motivo de ingreso</dt>
          <dd>{patient.admissionReason}</dd>
        </div>
        {/* Sólo los signos vitales que tienen un valor registrado. */}
        {Object.entries(patient.vitalSigns)
          .filter(([, value]) => value)
          .map(([key, value]) => (
            <div key={key}>
              <dt>{vitalSignLabels[key] ?? key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      {clinicalLists.map(({ key, label }) => {
        const values = patient[key]
        return values?.length ? (
          <div className="clinical-section" key={label}>
            <h3>{label}</h3>
            <ul>
              {values.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null
      })}
    </>
  )
}
