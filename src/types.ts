export type Role = 'ROOT' | 'MEDICO'
export interface Page<T> { content: T[]; totalElements: number; totalPages: number; number: number }
export interface Me { userId: string; username: string; displayName: string; roles: Role[]; permissions: string[] }
export interface Bed { id: string; visibleCode: string; sector: string; room: string; status: string; qrVersion: number; qrRotatedAt: string; version: number }
export interface Patient { id: string; fictionalDocument: string; givenName: string; familyName: string; birthDate: string; sex: string; active: boolean; admissionReason: string; baseConditions: string[]; vitalSigns: Record<string,string>; dailyEvolution: string[]; currentTreatment: string[]; indications: string[]; positiveStudies: string[]; version: number }
export interface AuditEvent { id: string; occurredAt: string; actorUsername: string; action: string; entityType: string; entityId?: string; outcome: string; correlationId: string }
export interface UserAccount { id: string; username: string; displayName: string; enabled: boolean; roles: Role[]; version: number }
export interface Assignment { id: string; bedId: string; patientId: string; startedAt: string; endedAt?: string; endReason?: string; version: number }
