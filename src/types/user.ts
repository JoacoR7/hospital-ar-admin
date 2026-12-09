import type { Role } from './common'

export interface UserAccount {
  id: string
  username: string
  displayName: string
  enabled: boolean
  roles: Role[]
  version: number
}

export interface NewUser {
  username: string
  displayName: string
  initialPassword: string
  roles: Role[]
}
