import type { Me, Role } from '../types'

export const roleLabels: Record<Role, string> = { ROOT: 'Administrador', MEDICO: 'Médico', ENFERMERO: 'Enfermero' }

export function isRoot(me: Pick<Me, 'roles'>): boolean {
  return me.roles.includes('ROOT')
}

export function canAccessRootArea(me: Pick<Me, 'roles'>): boolean {
  return isRoot(me)
}

export function mainRole(roles: Role[]): Role | undefined {
  return (['ROOT', 'MEDICO', 'ENFERMERO'] as const).find(role => roles.includes(role))
}

/** Sólo adapta la interfaz; el backend vuelve a validar cada operación. */
export function can(me: Pick<Me, 'permissions'>, permission: string): boolean {
  return me.permissions.includes(permission)
}
