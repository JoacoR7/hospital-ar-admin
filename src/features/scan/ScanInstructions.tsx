import { Icon } from '../../shared/components/Icon'

export function ScanInstructions() {
  return (
    <aside className="scan-instructions">
      <span className="module-icon module-icon--teal">
        <Icon name="qr" size={26} />
      </span>
      <p className="eyebrow">Información conectada</p>
      <h2>
        Un código.
        <br />
        La información que necesitás.
      </h2>
      <ol>
        <li>Buscá el QR de una cama registrada.</li>
        <li>Copiá su contenido o identificador.</li>
        <li>Consultá su estado y el paciente vinculado.</li>
      </ol>
      <p>
        Escaneá el QR con la aplicación de Hospital AR en Android para acceder a la información en realidad aumentada.
      </p>
    </aside>
  )
}
