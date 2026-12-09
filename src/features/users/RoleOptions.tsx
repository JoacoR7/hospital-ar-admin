import { roleLabels } from '../../auth/authorization'

const assignableRoles = ['MEDICO', 'ENFERMERO', 'ROOT'] as const

/** Las opciones de un select con los perfiles que se pueden asignar. */
export function RoleOptions() {
  return (
    <>
      {assignableRoles.map(role => (
        <option key={role} value={role}>
          {roleLabels[role]}
        </option>
      ))}
    </>
  )
}
