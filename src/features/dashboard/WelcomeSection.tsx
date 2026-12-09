import { Link } from 'react-router-dom'
import { Icon } from '../../shared/components/Icon'

/** Saludo con el acceso principal del perfil y la promoción de la consulta QR. */
export function WelcomeSection({ displayName, canAssign }: { displayName: string; canAssign: boolean }) {
  return (
    <section className="welcome-grid" aria-label="Bienvenida">
      <div className="welcome-hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="tiny-line" /> Gestión conectada
          </p>
          <h2>
            Más cerca de la información.
            <br />
            <em>Más tiempo para cuidar.</em>
          </h2>
          <p>
            Hola, {displayName}.{' '}
            {canAssign
              ? 'Administrá camas, pacientes y asignaciones desde un mismo lugar.'
              : 'Consultá camas y pacientes, y registrá los cuidados de enfermería.'}
          </p>
          <Link to={canAssign ? '/assignments' : '/patients'} className="button-primary">
            {canAssign ? 'Gestionar asignaciones' : 'Ver pacientes'} <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit art-orbit--outer" />
          <div className="art-orbit art-orbit--inner" />
          <div className="art-cross">
            <Icon name="plus" size={60} />
          </div>
          <div className="art-chip art-chip--heart">
            <Icon name="activity" size={23} />
          </div>
          <div className="art-chip art-chip--check">
            <Icon name="check" size={19} />
          </div>
          <span className="art-dot" />
        </div>
      </div>
      <Link to="/scan" className="scan-promo">
        <div className="scan-promo-top">
          <span className="scan-label">HOSPITAL AR</span>
          <Icon name="arrow" size={18} />
        </div>
        <div className="scan-art" aria-hidden="true">
          <span />
          <Icon name="qr" size={63} />
          <span />
        </div>
        <div>
          <h3>
            La información,
            <br />a un escaneo.
          </h3>
          <p>
            Explorá la consulta por código QR <Icon name="arrow" size={15} />
          </p>
        </div>
      </Link>
    </section>
  )
}
