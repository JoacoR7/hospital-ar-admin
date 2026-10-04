import { CButton, CCard, CCardBody, CFormInput } from '@coreui/react'
import { useState } from 'react'
import { useApi } from '../services/api'

export function ScanPage() {
  const { request } = useApi(); const [value, setValue] = useState(''); const [result, setResult] = useState<unknown>(); const [error, setError] = useState('')
  async function scan() { setError(''); try { setResult(await request('/qr-scans', { method: 'POST', body: JSON.stringify({ qrPublicId: value }) })) } catch (e) { setError(e instanceof Error ? e.message : 'Error') } }
  return <CCard><CCardBody><h1>Consulta QR</h1><p>Ingresá el identificador QR de una cama para consultar su información.</p><div className="d-flex gap-2"><CFormInput value={value} onChange={e => setValue(e.target.value)} placeholder="hospitalar://bed/..."/><CButton onClick={() => void scan()}>Consultar</CButton></div>{error && <p className="text-danger mt-3">{error}</p>}{result !== undefined && <pre className="mt-3 bg-light p-3">{JSON.stringify(result, null, 2)}</pre>}</CCardBody></CCard>
}
