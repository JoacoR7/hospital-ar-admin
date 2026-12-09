import { CButton, CFormInput, CFormLabel } from '@coreui/react'
import { type FormEvent, useState } from 'react'
import { errorMessage } from '../shared/utils/errors'
import { useAuth } from './useAuth'

/** Pantalla de inicio de sesión: usuario y contraseña en modo local, o redirección a Keycloak en producción. */
export function LoginScreen() {
  const auth = useAuth()
  return (
    <main className="login-screen">
      <section className="login-card">
        <div className="brand-mark brand-mark--large" aria-hidden="true">
          H+
        </div>
        <p className="eyebrow">Plataforma clínica</p>
        <h1>Hospital AR</h1>
        <p>Administrá la información clínica y la actividad de tu hospital.</p>
        {auth.localMode ? (
          <LocalLoginForm />
        ) : (
          <CButton className="primary-action" onClick={() => void auth.login()}>
            Iniciar sesión
          </CButton>
        )}
      </section>
    </main>
  )
}

function LocalLoginForm() {
  const { loginLocal } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      await loginLocal(String(data.get('username')), String(data.get('password')))
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible iniciar sesión'))
      setBusy(false)
    }
  }

  return (
    <form className="login-form" onSubmit={event => void submit(event)}>
      <CFormLabel htmlFor="login-username">Usuario</CFormLabel>
      <CFormInput id="login-username" name="username" required maxLength={120} autoComplete="username" autoFocus />
      <CFormLabel htmlFor="login-password">Contraseña</CFormLabel>
      <CFormInput
        id="login-password"
        name="password"
        type="password"
        required
        maxLength={128}
        autoComplete="current-password"
      />
      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}
      <CButton className="primary-action" type="submit" disabled={busy}>
        {busy ? 'Ingresando…' : 'Iniciar sesión'}
      </CButton>
    </form>
  )
}
