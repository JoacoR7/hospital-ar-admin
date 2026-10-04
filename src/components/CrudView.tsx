import { CButton, CCard, CCardBody } from '@coreui/react'
import type { ReactNode } from 'react'

export type CrudMode = 'list' | 'create' | 'edit'

interface CrudViewProps {
  title: string
  singular: string
  mode: CrudMode
  onCreate?: () => void
  onBack: () => void
  description?: string
  error?: string
  children: ReactNode
}

export function CrudView({ title, singular, mode, onCreate, onBack, description, error, children }: CrudViewProps) {
  const isList = mode === 'list'

  return <CCard className="crud-card"><CCardBody>
    <div className="crud-heading">
      <div>
        <p className="eyebrow">Gestión administrativa</p>
        <h1>{isList ? title : `${mode === 'create' ? 'Crear' : 'Editar'} ${singular}`}</h1>
        {description && <p className="crud-description">{description}</p>}
      </div>
      {isList
        ? onCreate && <CButton type="button" className="crud-create-button" onClick={onCreate}><span aria-hidden="true">+</span> Crear {singular}</CButton>
        : <CButton type="button" className="crud-back-button" onClick={onBack}>← Volver a la lista</CButton>}
    </div>
    {error && <div className="crud-error" role="alert">{error}</div>}
    {children}
  </CCardBody></CCard>
}

export function CrudFormActions({ mode, busy, submitDisabled = false, onCancel }: { mode: Exclude<CrudMode, 'list'>, busy: boolean, submitDisabled?: boolean, onCancel: () => void }) {
  return <div className="crud-form-actions">
    <CButton type="button" className="crud-cancel-button" onClick={onCancel} disabled={busy}>Cancelar</CButton>
    <CButton type="submit" className="crud-submit-button" disabled={busy || submitDisabled}>{busy ? 'Guardando…' : mode === 'create' ? 'Crear' : 'Guardar cambios'}</CButton>
  </div>
}
