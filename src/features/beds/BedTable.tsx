import { CButton, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from '@coreui/react'
import { Icon } from '../../shared/components/Icon'
import { StatusBadge } from '../../shared/components/StatusBadge'
import type { Bed } from '../../types'

type BedTableProps = {
  beds: Bed[]
  /** Muestra las acciones de administración: editar y rotar el QR. */
  canEdit: boolean
  onOpenQr: (bed: Bed) => void
  onDownloadQr: (bed: Bed) => void
  onEdit: (bed: Bed) => void
  onRotateQr: (bed: Bed) => void
}

export function BedTable({ beds, canEdit, onOpenQr, onDownloadQr, onEdit, onRotateQr }: BedTableProps) {
  return (
    <CTable responsive striped>
      <CTableHead>
        <CTableRow>
          <CTableHeaderCell>Código</CTableHeaderCell>
          <CTableHeaderCell>Ubicación</CTableHeaderCell>
          <CTableHeaderCell>Estado</CTableHeaderCell>
          <CTableHeaderCell>QR y acciones</CTableHeaderCell>
        </CTableRow>
      </CTableHead>
      <CTableBody>
        {beds.map(bed => (
          <CTableRow key={bed.id}>
            <CTableDataCell>
              <span className="table-code">
                <Icon name="bed" size={16} />
                {bed.visibleCode}
              </span>
            </CTableDataCell>
            <CTableDataCell>
              {bed.sector}
              <span className="cell-detail">Habitación {bed.room}</span>
            </CTableDataCell>
            <CTableDataCell>
              <StatusBadge status={bed.status} />
            </CTableDataCell>
            <CTableDataCell>
              <CButton
                size="sm"
                color="primary"
                variant="outline"
                onClick={() => onOpenQr(bed)}
                title="Abrir QR en otra pestaña"
              >
                Ver QR
              </CButton>
              <CButton size="sm" color="primary" className="ms-2" variant="outline" onClick={() => onDownloadQr(bed)}>
                Descargar QR
              </CButton>
              {canEdit && (
                <>
                  <CButton size="sm" color="primary" className="ms-2" variant="outline" onClick={() => onEdit(bed)}>
                    Editar
                  </CButton>
                  <CButton size="sm" color="warning" className="ms-2" onClick={() => onRotateQr(bed)}>
                    Rotar QR
                  </CButton>
                </>
              )}
            </CTableDataCell>
          </CTableRow>
        ))}
      </CTableBody>
    </CTable>
  )
}
