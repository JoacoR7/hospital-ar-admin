import { CButton, CCard, CCardBody, CFormInput } from '@coreui/react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../shared/components/Icon'
import { PageHeader } from '../../shared/components/PageHeader'
import { ScanInstructions } from './ScanInstructions'
import { ScanResultView } from './ScanResultView'
import { useQrScan } from './useQrScan'

export function ScanPage() {
  const { result, error, loading, scan } = useQrScan()
  const [value, setValue] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    void scan(value)
  }

  return (
    <>
      <PageHeader
        icon="qr"
        title="Consulta QR"
        description="Accedé a la información de una cama a través de su identificador."
      />
      {result?.patient?.patientId && (
        <p>
          <Link className="btn btn-primary" to={`/patients/${result.patient.patientId}/record`}>
            Ver la ficha completa del paciente
          </Link>
        </p>
      )}
      <div className="scan-layout">
        <CCard>
          <CCardBody>
            <h2 className="form-section-heading">
              Consultar un código<span>Pegá el contenido del QR para ver su información.</span>
            </h2>
            <form className="scan-form" onSubmit={submit}>
              <label htmlFor="qr-value">Código o identificador QR</label>
              <CFormInput
                id="qr-value"
                value={value}
                onChange={event => setValue(event.target.value)}
                placeholder="hospitalar://bed/…"
                required
                autoComplete="off"
              />
              <p className="scan-help">También podés ingresar el identificador público de la cama.</p>
              <CButton color="primary" type="submit" disabled={loading || !value.trim()}>
                {loading ? 'Consultando…' : 'Consultar código'} <Icon name="arrow" size={15} />
              </CButton>
            </form>
            {error && (
              <p className="text-danger mt-3" role="alert">
                {error}
              </p>
            )}
            {!result && !error && (
              <div className="scan-idle empty-state" role="status">
                <Icon name="qr" size={33} />
                <strong>{loading ? 'Buscando la información de la cama…' : 'La información aparecerá acá'}</strong>
                <span>Ingresá un identificador para comenzar.</span>
              </div>
            )}
            {result && <ScanResultView result={result} />}
          </CCardBody>
        </CCard>
        <ScanInstructions />
      </div>
    </>
  )
}
