import type { ClinicalData } from '../../types'

/** Los signos vitales que registra el sistema, en el orden en que se muestran. */
export const vitalSignLabels: Record<string, string> = {
  heartRate: 'Frecuencia cardíaca',
  bloodPressure: 'Presión arterial',
  temperature: 'Temperatura',
  oxygenSaturation: 'Saturación de oxígeno',
  respiratoryRate: 'Frecuencia respiratoria',
}

type ListKey = 'baseConditions' | 'dailyEvolution' | 'currentTreatment' | 'indications' | 'positiveStudies'

/** Las listas de la ficha clínica, en el orden en que se muestran. */
export const clinicalLists: { key: ListKey & keyof ClinicalData; label: string }[] = [
  { key: 'baseConditions', label: 'Patologías de base' },
  { key: 'dailyEvolution', label: 'Evolución diaria' },
  { key: 'currentTreatment', label: 'Tratamiento actual' },
  { key: 'indications', label: 'Indicaciones' },
  { key: 'positiveStudies', label: 'Estudios positivos' },
]
