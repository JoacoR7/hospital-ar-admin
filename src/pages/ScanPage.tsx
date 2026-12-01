import { CButton, CCard, CCardBody, CFormInput } from '@coreui/react'
import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../services/api'
import type { Bed } from '../types'
import { PageHeader, StatusBadge } from '../components/PageHeader'
import { Icon } from '../components/Icon'

type ScanResult = {
  outcome: string
  scannedAt: string
  bed: Pick<Bed, 'visibleCode' | 'sector' | 'room' | 'status'>
  patient?: { patientId: string; displayName: string; age: number; sex: string; admissionReason: string; baseConditions: string[]; vitalSigns: Record<string, string>; dailyEvolution: string[]; currentTreatment: string[]; indications: string[]; positiveStudies: string[] }
}

export function ScanPage() {
  const { request } = useApi()
  const [value, setValue] = useState('')
  const [result, setResult] = useState<ScanResult>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function scan(event: FormEvent) {
    event.preventDefault(); setError(''); setResult(undefined); setLoading(true)
    try { setResult(await request<ScanResult>('/qr-scans', { method: 'POST', body: JSON.stringify({ qrPublicId: value.trim() }) })) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No fue posible consultar el código') }
    finally { setLoading(false) }
  }
  const vitalLabels: Record<string, string> = { heartRate: 'Frecuencia cardíaca', bloodPressure: 'Tensión arterial', temperature: 'Temperatura', oxygenSaturation: 'Saturación de oxígeno', respiratoryRate: 'Frecuencia respiratoria' }
  return <><PageHeader icon="qr" title="Consulta QR" description="Accedé a la información de una cama a través de su identificador." />
    {result?.patient?.patientId && <p><Link className="btn btn-primary" to={`/patients/${result.patient.patientId}/record`}>Ver historia clínica y archivos del paciente</Link></p>}
    <div className="scan-layout"><CCard><CCardBody><h2 className="form-section-heading">Consultar un código<span>Pegá el contenido del QR para ver su información.</span></h2><form className="scan-form" onSubmit={event => void scan(event)}><label htmlFor="qr-value">Código o identificador QR</label><CFormInput id="qr-value" value={value} onChange={event => setValue(event.target.value)} placeholder="hospitalar://bed/…" required autoComplete="off" /><p className="scan-help">También podés ingresar el identificador público de la cama.</p><CButton color="primary" type="submit" disabled={loading || !value.trim()}>{loading ? 'Consultando…' : 'Consultar código'} <Icon name="arrow" size={15} /></CButton></form>
      {error && <p className="text-danger mt-3" role="alert">{error}</p>}
      {!result && !error && <div className="scan-idle empty-state" role="status"><Icon name="qr" size={33} /><strong>{loading ? 'Buscando la información de la cama…' : 'La información aparecerá acá'}</strong><span>Ingresá un identificador para comenzar.</span></div>}
      {result && <section className="scan-result" aria-label="Resultado de la consulta" aria-live="polite"><div className="scan-bed-heading"><div><span className="eyebrow">Cama encontrada</span><h2>{result.bed.visibleCode}</h2><p>{result.bed.sector} · Habitación {result.bed.room}</p></div><StatusBadge status={result.outcome} /></div>{result.patient ? <><div className="scan-patient"><span className="module-icon module-icon--teal"><Icon name="patients" /></span><div><h3>{result.patient.displayName}</h3><p>{result.patient.age} años · {result.patient.sex}</p></div></div><dl className="clinical-details"><div><dt>Motivo de ingreso</dt><dd>{result.patient.admissionReason}</dd></div>{Object.entries(result.patient.vitalSigns).filter(([, v]) => v).map(([key, val]) => <div key={key}><dt>{vitalLabels[key] ?? key}</dt><dd>{val}</dd></div>)}</dl>{([{ label: 'Patologías de base', values: result.patient.baseConditions }, { label: 'Evolución diaria', values: result.patient.dailyEvolution }, { label: 'Tratamiento actual', values: result.patient.currentTreatment }, { label: 'Indicaciones', values: result.patient.indications }, { label: 'Estudios positivos', values: result.patient.positiveStudies }]).map(section => section.values?.length ? <div className="clinical-section" key={section.label}><h3>{section.label}</h3><ul>{section.values.map((item, index) => <li key={index}>{item}</li>)}</ul></div> : null)}</> : <p className="inline-notice">Esta cama no tiene un paciente asignado.</p>}<p className="scan-timestamp">Consultado el {new Date(result.scannedAt).toLocaleString('es-AR')}</p></section>}
    </CCardBody></CCard><aside className="scan-instructions"><span className="module-icon module-icon--teal"><Icon name="qr" size={26} /></span><p className="eyebrow">Información conectada</p><h2>Un código.<br />La información que necesitás.</h2><ol><li>Buscá el QR de una cama registrada.</li><li>Copiá su contenido o identificador.</li><li>Consultá su estado y el paciente vinculado.</li></ol><p>Escaneá el QR con la aplicación de Hospital AR en Android para acceder a la información en realidad aumentada.</p></aside></div>
  </>
}
