import type { Me } from './types'

export function isRoot(me: Pick<Me, 'roles'>): boolean {
  return me.roles.includes('ROOT')
}

export function canAccessRootArea(me: Pick<Me, 'roles'>): boolean {
  return isRoot(me)
}
