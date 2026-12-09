import { useState } from 'react'
import { useQrScansApi } from '../../api/qrScans'
import { errorMessage } from '../../shared/utils/errors'
import type { ScanResult } from '../../types'

/** Consulta de un QR desde el panel: la misma información que recibe la app móvil al escanearlo. */
export function useQrScan() {
  const api = useQrScansApi()
  const [result, setResult] = useState<ScanResult>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function scan(value: string) {
    setError('')
    setResult(undefined)
    setLoading(true)
    try {
      setResult(await api.scan(value.trim()))
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible consultar el código'))
    } finally {
      setLoading(false)
    }
  }

  return { result, error, loading, scan }
}
