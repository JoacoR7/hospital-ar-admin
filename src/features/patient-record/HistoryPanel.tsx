import { CButton, CCard, CCardBody, CFormInput, CFormLabel, CFormTextarea } from '@coreui/react'
import type { FormEvent } from 'react'
import { formatClinicalDateTime } from '../../shared/utils/format'
import type { HistoryEntry, NewHistoryEntry } from '../../types'

type HistoryPanelProps = {
  entries: HistoryEntry[]
  /** Perfil médico: registro clínico. Si no, notas de enfermería. */
  medical: boolean
  busy: string
  onAdd: (entry: NewHistoryEntry, onSaved: () => void) => void
}

/** Formulario para agregar entradas y la línea de tiempo de la historia clínica. */
export function HistoryPanel({ entries, medical, busy, onAdd }: HistoryPanelProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const occurredAt = String(data.get('occurredAt') ?? '')
    onAdd(
      {
        title: String(data.get('title')),
        body: String(data.get('body')),
        occurredAt: occurredAt ? new Date(occurredAt).toISOString() : null,
      },
      () => form.reset(),
    )
  }

  return (
    <CCard>
      <CCardBody>
        <h2>{medical ? 'Registro de historia clínica' : 'Notas de enfermería'}</h2>
        <p className="record-muted">Las entradas se conservan con su fecha y autor.</p>
        <form className="record-form" onSubmit={submit}>
          <div>
            <CFormLabel htmlFor="entry-title">Título</CFormLabel>
            <CFormInput
              id="entry-title"
              name="title"
              required
              maxLength={160}
              placeholder="Ej. Evolución de la mañana"
            />
          </div>
          <div>
            <CFormLabel htmlFor="entry-date">Fecha y hora (opcional)</CFormLabel>
            <CFormInput id="entry-date" name="occurredAt" type="datetime-local" />
          </div>
          <div>
            <CFormLabel htmlFor="entry-body">{medical ? 'Registro clínico' : 'Nota de enfermería'}</CFormLabel>
            <CFormTextarea id="entry-body" name="body" rows={5} required maxLength={20000} />
          </div>
          <CButton color="primary" type="submit" disabled={!!busy}>
            {busy === 'entry' ? 'Guardando…' : 'Agregar entrada'}
          </CButton>
        </form>
        <div className="history-timeline">
          {!entries.length && <p className="record-muted">Todavía no hay entradas adicionales.</p>}
          {entries.map(entry => (
            <article key={entry.id}>
              <h3>{entry.title}</h3>
              <p className="record-muted">
                {formatClinicalDateTime(entry.occurredAt)} · {entry.authorName} ·{' '}
                {entry.entryType === 'NURSING' ? 'Enfermería' : 'Médica'}
              </p>
              <p className="record-text">{entry.body}</p>
            </article>
          ))}
        </div>
      </CCardBody>
    </CCard>
  )
}
