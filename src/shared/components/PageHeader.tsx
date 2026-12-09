import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

type PageHeaderProps = { title: string; description: string; icon: IconName; children?: ReactNode }

/** Encabezado común de las pantallas; `children` son las acciones que van a la derecha. */
export function PageHeader({ title, description, icon, children }: PageHeaderProps) {
  return (
    <div className="page-heading">
      <div className="page-heading-copy">
        <span className="page-heading-icon">
          <Icon name={icon} size={25} />
        </span>
        <div>
          <p className="eyebrow">Espacio de trabajo</p>
          <h1>{title}</h1>
          <p className="page-description">{description}</p>
        </div>
      </div>
      {children}
    </div>
  )
}
