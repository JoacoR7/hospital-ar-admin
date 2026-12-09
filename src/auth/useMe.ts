import { useOutletContext } from 'react-router-dom'
import type { Me } from '../types'

/** Lo que `Layout` comparte con las pantallas que muestra. */
export type SessionContext = { me: Me }

/** El usuario de la sesión. Sólo se puede usar en las pantallas que se muestran dentro de `Layout`. */
export function useMe(): Me {
  return useOutletContext<SessionContext>().me
}
