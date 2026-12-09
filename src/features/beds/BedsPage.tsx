import { CCard, CCardBody } from '@coreui/react'
import { useState } from 'react'
import { isRoot } from '../../auth/authorization'
import { useMe } from '../../auth/useMe'
import { EmptyState } from '../../shared/components/EmptyState'
import { PageHeader } from '../../shared/components/PageHeader'
import { TableToolbar } from '../../shared/components/TableToolbar'
import { matchesSearch } from '../../shared/utils/search'
import type { Bed, BedInput } from '../../types'
import { BedForm } from './BedForm'
import { BedTable } from './BedTable'
import { useBeds } from './useBeds'

export function BedsPage() {
  const canEdit = isRoot(useMe())
  const { beds, error, loading, saving, save, rotateQr, downloadQr, openQr } = useBeds()
  const [editing, setEditing] = useState<Bed>()
  const [search, setSearch] = useState('')
  const filtered = beds.filter(bed => matchesSearch(`${bed.visibleCode} ${bed.sector} ${bed.room}`, search))

  function saveBed(input: BedInput, resetForm: () => void) {
    void save(input, editing?.id, () => {
      resetForm()
      setEditing(undefined)
    })
  }

  function edit(bed: Bed) {
    setEditing(bed)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function rotate(bed: Bed) {
    if (confirm('¿Rotar el QR? El anterior quedará inválido.')) void rotateQr(bed)
  }

  return (
    <>
      <PageHeader
        icon="bed"
        title="Camas"
        description="Organizá la disponibilidad, las ubicaciones y los códigos QR."
      />
      <CCard>
        <CCardBody>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          {canEdit && (
            <BedForm editing={editing} saving={saving} onSave={saveBed} onCancel={() => setEditing(undefined)} />
          )}
          <TableToolbar
            title="Camas registradas"
            count={beds.length}
            description="Disponibilidad y ubicación de cada cama"
            search={{
              label: 'Buscar camas',
              placeholder: 'Buscar código, sector o habitación',
              value: search,
              onChange: setSearch,
            }}
          />
          {loading ? (
            <EmptyState loading text="" />
          ) : error && !beds.length ? (
            <EmptyState text="No pudimos cargar las camas" />
          ) : !filtered.length ? (
            <EmptyState text={search ? 'No encontramos camas con esa búsqueda' : 'Todavía no hay camas registradas'} />
          ) : (
            <BedTable
              beds={filtered}
              canEdit={canEdit}
              onOpenQr={bed => void openQr(bed)}
              onDownloadQr={bed => void downloadQr(bed)}
              onEdit={edit}
              onRotateQr={rotate}
            />
          )}
        </CCardBody>
      </CCard>
    </>
  )
}
