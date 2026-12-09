export type Role = 'ROOT' | 'MEDICO' | 'ENFERMERO'

/** Una página de resultados tal como la devuelve el backend. */
export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
}

/** El usuario que inició sesión, con los permisos que le otorga el backend. */
export interface Me {
  userId: string
  username: string
  displayName: string
  roles: Role[]
  permissions: string[]
}
