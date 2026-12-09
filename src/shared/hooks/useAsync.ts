import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../utils/errors'

/**
 * Carga datos al montar la pantalla y expone su estado. Si una recarga falla se conservan los datos anteriores.
 * `loader` debe ser estable (por ejemplo, creado con `useCallback`): cada vez que cambia se vuelve a cargar.
 * `setError` permite que las acciones de la pantalla muestren sus errores en el mismo lugar.
 */
export function useAsync<T>(loader: () => Promise<T>, fallbackError: string) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await loader())
    } catch (failure) {
      setError(errorMessage(failure, fallbackError))
    } finally {
      setLoading(false)
    }
  }, [loader, fallbackError])

  // Cargar datos del servidor es justamente sincronizar con un sistema externo: el estado de carga se actualiza al empezar.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload()
  }, [reload])

  return { data, error, setError, loading, reload }
}
