import { CButton, CForm, CFormInput, CFormLabel, CFormSelect } from '@coreui/react'
import type { FormEvent } from 'react'
import type { NewUser, Role } from '../../types'
import { RoleOptions } from './RoleOptions'

type UserFormProps = { saving: boolean; onCreate: (user: NewUser, onSaved: () => void) => void }

export function UserForm({ saving, onCreate }: UserFormProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    onCreate(
      {
        username: String(data.get('username')),
        displayName: String(data.get('displayName')),
        initialPassword: String(data.get('initialPassword')),
        roles: [String(data.get('role')) as Role],
      },
      () => form.reset(),
    )
  }

  return (
    <>
      <h2 className="form-section-heading">
        Crear un usuario<span>Definí sus datos de acceso y su rol.</span>
      </h2>
      <CForm className="row g-2 mb-3" onSubmit={submit}>
        <div className="col">
          <CFormLabel htmlFor="user-name">Usuario</CFormLabel>
          <CFormInput
            id="user-name"
            name="username"
            placeholder="Ej. m.garcia"
            required
            maxLength={120}
            autoComplete="off"
          />
        </div>
        <div className="col">
          <CFormLabel htmlFor="user-display">Nombre visible</CFormLabel>
          <CFormInput id="user-display" name="displayName" placeholder="Nombre y apellido" required maxLength={160} />
        </div>
        <div className="col">
          <CFormLabel htmlFor="user-password">Clave temporal</CFormLabel>
          <CFormInput
            id="user-password"
            name="initialPassword"
            type="password"
            placeholder="Mínimo 12 caracteres"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
          />
        </div>
        <div className="col">
          <CFormLabel htmlFor="user-role">Rol de acceso</CFormLabel>
          <CFormSelect id="user-role" name="role" defaultValue="MEDICO">
            <RoleOptions />
          </CFormSelect>
        </div>
        <div className="col-auto">
          <CButton color="primary" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Crear usuario'}
          </CButton>
        </div>
      </CForm>
      <p className="field-hint mb-4">Con Keycloak, la contraseña temporal se cambia en el primer acceso.</p>
    </>
  )
}
