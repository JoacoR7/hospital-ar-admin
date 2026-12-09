/** Signos vitales por clave (`heartRate`, `bloodPressure`…). Un valor vacío significa que no hay registro. */
export type VitalSigns = Record<string, string>

/** Los datos clínicos que comparten la ficha, la historia clínica y la consulta QR. */
export interface ClinicalData {
  admissionReason: string
  baseConditions: string[]
  vitalSigns: VitalSigns
  dailyEvolution: string[]
  currentTreatment: string[]
  indications: string[]
  /** El backend no lo envía a los perfiles que no pueden ver estudios. */
  positiveStudies?: string[]
}

export interface Patient extends ClinicalData {
  id: string
  fictionalDocument: string
  givenName: string
  familyName: string
  birthDate: string
  sex: string
  active: boolean
  version: number
}

/** Datos para crear un paciente o, con `version`, modificarlo. */
export type PatientInput = Omit<Patient, 'id' | 'active' | 'version'> & { version?: number }
