export interface Assignment {
  id: string
  bedId: string
  patientId: string
  startedAt: string
  endedAt?: string
  endReason?: string
  version: number
}

/** Las versiones evitan asignar una cama o un paciente que otro usuario modificó mientras tanto. */
export interface NewAssignment {
  bedId: string
  patientId: string
  bedVersion: number
  patientVersion: number
}
