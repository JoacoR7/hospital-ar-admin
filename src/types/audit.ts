export interface AuditEvent {
  id: string
  occurredAt: string
  actorUsername: string
  action: string
  entityType: string
  entityId?: string
  outcome: string
  correlationId: string
}
