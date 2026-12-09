import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../../shared/components/Icon'

type QuickAccessProps = { canEditBeds: boolean; canAssign: boolean }

/** Accesos directos a las secciones, según lo que permite el perfil. */
export function QuickAccess({ canEditBeds, canAssign }: QuickAccessProps) {
  const modules: { to: string; icon: IconName; title: string; text: string; tone: string }[] = [
    {
      to: '/beds',
      icon: 'bed',
      title: canEditBeds ? 'Gestionar camas' : 'Ver camas',
      text: 'Ubicaciones, estados y códigos QR',
      tone: 'teal',
    },
    {
      to: '/patients',
      icon: 'patients',
      title: 'Ver pacientes',
      text: 'Información y seguimiento clínico',
      tone: 'blue',
    },
    ...(canAssign
      ? [
          {
            to: '/assignments',
            icon: 'link' as const,
            title: 'Asignar una cama',
            text: 'Vinculá pacientes y disponibilidad',
            tone: 'violet',
          },
        ]
      : []),
    { to: '/scan', icon: 'qr', title: 'Consultar un QR', text: 'Accedé a la información vinculada', tone: 'amber' },
  ]
  return (
    <section className="quick-access">
      <div className="panel-heading">
        <div>
          <h2>¿Por dónde empezamos?</h2>
          <p>Todo lo que necesitás, a mano</p>
        </div>
      </div>
      <div className="module-grid">
        {modules.map(module => (
          <Link to={module.to} className="module-card" key={module.to}>
            <span className={`module-icon module-icon--${module.tone}`}>
              <Icon name={module.icon} size={22} />
            </span>
            <Icon name="arrow" size={17} />
            <div>
              <h3>{module.title}</h3>
              <p>{module.text}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
