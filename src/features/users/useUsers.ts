import { useState } from 'react'
import { useUsersApi } from '../../api/users'
import { useAsync } from '../../shared/hooks/useAsync'
import { errorMessage } from '../../shared/utils/errors'
import type { NewUser, Role, UserAccount } from '../../types'

/** Estado y acciones de la administración de usuarios. */
export function useUsers() {
  const api = useUsersApi()
  const {
    data: users = [],
    error,
    setError,
    loading,
    reload,
  } = useAsync(api.list, 'No fue posible cargar los usuarios')
  const [saving, setSaving] = useState(false)

  /** Crea el usuario. `onSaved` se ejecuta al crearlo, antes de recargar la lista. */
  async function create(user: NewUser, onSaved: () => void) {
    setError('')
    setSaving(true)
    try {
      await api.create(user)
      onSaved()
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible crear el usuario'))
    } finally {
      setSaving(false)
    }
  }

  async function update(user: UserAccount, changes: { enabled: boolean; role: Role }) {
    setError('')
    setSaving(true)
    try {
      await api.update(user, changes)
      await reload()
    } catch (failure) {
      setError(errorMessage(failure, 'No fue posible actualizar el usuario'))
    } finally {
      setSaving(false)
    }
  }

  return { users, error, loading, saving, create, update }
}
