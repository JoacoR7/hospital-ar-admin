import { vi } from 'vitest'

export type Call = { method: string; path: string; body?: unknown }
type Reply = { status?: number; json?: unknown; text?: string; type?: string }
type Handler = (call: Call, match: RegExpMatchArray) => Reply
type Route = { method: string; pattern: RegExp; handler: Handler }

const permissions = {
  base: [
    'BED_READ',
    'QR_READ',
    'QR_SCAN',
    'PATIENT_READ',
    'VITAL_SIGNS_WRITE',
    'CLINICAL_HISTORY_READ',
    'CLINICAL_HISTORY_WRITE',
    'PATIENT_DOCUMENT_READ',
  ],
  full: ['PATIENT_WRITE', 'ASSIGNMENT_WRITE', 'STUDY_READ', 'PATIENT_DOCUMENT_WRITE', 'CLINICAL_HISTORY_EXPORT'],
  root: ['BED_WRITE', 'QR_ROTATE', 'USER_ADMIN', 'AUDIT_READ'],
}

export const profiles = {
  ROOT: {
    userId: 'u1',
    username: 'root.demo',
    displayName: 'Rocío Admin',
    roles: ['ROOT'],
    permissions: [...permissions.base, ...permissions.full, ...permissions.root],
  },
  MEDICO: {
    userId: 'u2',
    username: 'medico.rivas',
    displayName: 'Martina Rivas',
    roles: ['MEDICO'],
    permissions: [...permissions.base, ...permissions.full],
  },
  ENFERMERO: {
    userId: 'u3',
    username: 'enfermero.luna',
    displayName: 'Lucas Luna',
    roles: ['ENFERMERO'],
    permissions: permissions.base,
  },
}
export type Profile = keyof typeof profiles

export const beds = [
  {
    id: 'b1',
    visibleCode: 'BED-22',
    sector: 'Clínica médica',
    room: '201',
    status: 'OCCUPIED',
    qrVersion: 1,
    qrRotatedAt: '2026-11-01T10:00:00Z',
    version: 3,
  },
  {
    id: 'b2',
    visibleCode: 'BED-23',
    sector: 'Clínica médica',
    room: '202',
    status: 'AVAILABLE',
    qrVersion: 1,
    qrRotatedAt: '2026-11-01T10:00:00Z',
    version: 2,
  },
  {
    id: 'b3',
    visibleCode: 'BED-24',
    sector: 'Cardiología',
    room: '301',
    status: 'OUT_OF_SERVICE',
    qrVersion: 2,
    qrRotatedAt: '2026-11-02T10:00:00Z',
    version: 1,
  },
  {
    id: 'b4',
    visibleCode: 'BED-25',
    sector: 'Cardiología',
    room: '302',
    status: 'AVAILABLE',
    qrVersion: 1,
    qrRotatedAt: '2026-11-01T10:00:00Z',
    version: 0,
  },
]

const vitalSigns = {
  heartRate: '82 lpm',
  bloodPressure: '130/85 mmHg',
  temperature: '36.8 °C',
  oxygenSaturation: '97 %',
  respiratoryRate: '',
}
export const patients = [
  {
    id: 'p1',
    fictionalDocument: '30111222',
    givenName: 'Ana',
    familyName: 'Pérez',
    birthDate: '1970-04-12',
    sex: 'F',
    active: true,
    admissionReason: 'Neumonía',
    baseConditions: ['Hipertensión', 'Diabetes tipo 2'],
    vitalSigns,
    dailyEvolution: ['Afebril'],
    currentTreatment: ['Amoxicilina'],
    indications: ['Control de saturación'],
    positiveStudies: ['Radiografía con infiltrado'],
    version: 5,
  },
  {
    id: 'p2',
    fictionalDocument: '28999888',
    givenName: 'Martín',
    familyName: 'Gómez',
    birthDate: '1965-09-30',
    sex: 'M',
    active: true,
    admissionReason: 'Control postoperatorio',
    baseConditions: [],
    vitalSigns: {},
    dailyEvolution: [],
    currentTreatment: [],
    indications: [],
    positiveStudies: [],
    version: 1,
  },
  {
    id: 'p3',
    fictionalDocument: '40555666',
    givenName: 'Sofía',
    familyName: 'Herrera',
    birthDate: '1990-01-20',
    sex: 'F',
    active: true,
    admissionReason: 'Observación',
    baseConditions: [],
    vitalSigns: {},
    dailyEvolution: [],
    currentTreatment: [],
    indications: [],
    positiveStudies: [],
    version: 0,
  },
]

const assignmentsByBed: Record<string, unknown[]> = {
  b1: [
    { id: 'a1', bedId: 'b1', patientId: 'p1', startedAt: '2026-12-01T09:30:00Z', version: 4 },
    {
      id: 'a0',
      bedId: 'b1',
      patientId: 'p2',
      startedAt: '2026-11-01T09:30:00Z',
      endedAt: '2026-11-20T09:30:00Z',
      endReason: 'Alta',
      version: 2,
    },
  ],
}

export const users = [
  { id: 'u1', username: 'root.demo', displayName: 'Rocío Admin', enabled: true, roles: ['ROOT'], version: 1 },
  { id: 'u2', username: 'medico.rivas', displayName: 'Martina Rivas', enabled: true, roles: ['MEDICO'], version: 2 },
  { id: 'u3', username: 'enfermero.luna', displayName: 'Lucas Luna', enabled: false, roles: ['ENFERMERO'], version: 3 },
]

const auditEvents = [
  {
    id: 'e1',
    occurredAt: '2026-12-07T14:00:00Z',
    actorUsername: 'medico.rivas',
    action: 'QR_SCANNED',
    entityType: 'BED',
    entityId: 'b1',
    outcome: 'SUCCESS',
    correlationId: 'corr-1',
  },
  {
    id: 'e2',
    occurredAt: '2026-12-07T15:30:00Z',
    actorUsername: 'root.demo',
    action: 'BED_QR_ROTATED',
    entityType: 'BED',
    entityId: 'b3',
    outcome: 'SUCCESS',
    correlationId: 'corr-2',
  },
]

export function clinicalHistory(nurse = false) {
  const patient = patients[0]
  return {
    patientId: 'p1',
    displayName: 'Ana Pérez',
    fictionalDocument: patient.fictionalDocument,
    birthDate: patient.birthDate,
    sex: patient.sex,
    admissionReason: patient.admissionReason,
    baseConditions: patient.baseConditions,
    vitalSigns: patient.vitalSigns,
    dailyEvolution: patient.dailyEvolution,
    currentTreatment: patient.currentTreatment,
    indications: patient.indications,
    ...(nurse ? {} : { positiveStudies: patient.positiveStudies }),
    clinicalUpdatedAt: '2026-12-05T10:00:00Z',
    version: 7,
    entries: [
      {
        id: 'h1',
        title: 'Ingreso',
        body: 'Paciente estable.',
        occurredAt: '2026-12-01T10:00:00Z',
        authorName: 'Martina Rivas',
        createdAt: '2026-12-01T10:05:00Z',
        entryType: 'MEDICAL',
      },
      {
        id: 'h2',
        title: 'Control nocturno',
        body: 'Durmió bien.',
        occurredAt: '2026-12-02T03:00:00Z',
        authorName: 'Lucas Luna',
        createdAt: '2026-12-02T03:10:00Z',
        entryType: 'NURSING',
      },
    ],
    documents: [
      {
        id: 'd1',
        fileName: 'notas.txt',
        mediaType: 'text/plain',
        sizeBytes: 2048,
        category: 'OTHER',
        description: 'Notas de guardia',
        createdAt: '2026-12-03T12:00:00Z',
        uploadedByName: 'Martina Rivas',
      },
      ...(nurse
        ? []
        : [
            {
              id: 'd2',
              fileName: 'estudio.pdf',
              mediaType: 'application/pdf',
              sizeBytes: 51200,
              category: 'STUDY',
              description: '',
              createdAt: '2026-12-04T12:00:00Z',
              uploadedByName: 'Martina Rivas',
            },
          ]),
    ],
  }
}

export function scanResult(nurse = false) {
  const { positiveStudies, ...patient } = patients[0]
  return {
    outcome: 'OCCUPIED',
    scannedAt: '2026-12-08T12:00:00Z',
    bed: { visibleCode: 'BED-22', sector: 'Clínica médica', room: '201', status: 'OCCUPIED' },
    patient: {
      patientId: 'p1',
      displayName: 'Ana Pérez',
      age: 56,
      sex: patient.sex,
      admissionReason: patient.admissionReason,
      baseConditions: patient.baseConditions,
      vitalSigns: patient.vitalSigns,
      dailyEvolution: patient.dailyEvolution,
      currentTreatment: patient.currentTreatment,
      indications: patient.indications,
      ...(nurse ? {} : { positiveStudies }),
    },
  }
}

const page = <T>(content: T[]) => ({ content, totalElements: content.length, totalPages: 1, number: 0 })
const problem = (status: number, detail: string): Reply => ({ status, json: { detail } })

/** Backend en memoria: responde como la API real y registra cada pedido que recibe. */
export function createBackend(profile: Profile) {
  const calls: Call[] = []
  const nurse = profile === 'ENFERMERO'
  const overrides: Route[] = []
  const routes: Route[] = [
    { method: 'GET', pattern: /^\/me$/, handler: () => ({ json: profiles[profile] }) },
    { method: 'GET', pattern: /^\/beds\?size=100(&page=\d+)?$/, handler: () => ({ json: page(beds) }) },
    { method: 'POST', pattern: /^\/beds$/, handler: () => ({ status: 201, json: { ...beds[0], id: 'b9' } }) },
    { method: 'PUT', pattern: /^\/beds\/(\w+)$/, handler: () => ({ json: beds[0] }) },
    { method: 'POST', pattern: /^\/beds\/(\w+)\/qr-rotations$/, handler: () => ({ json: beds[0] }) },
    { method: 'GET', pattern: /^\/beds\/(\w+)\/qr\.svg$/, handler: () => ({ text: '<svg/>', type: 'image/svg+xml' }) },
    {
      method: 'GET',
      pattern: /^\/beds\/(\w+)\/assignments$/,
      handler: (_, m) => ({ json: assignmentsByBed[m[1]] ?? [] }),
    },
    {
      method: 'GET',
      pattern: /^\/patients\?size=100$/,
      handler: () => ({ json: page(nurse ? patients.map(({ positiveStudies: _, ...rest }) => rest) : patients) }),
    },
    {
      method: 'GET',
      pattern: /^\/patients\?size=1$/,
      handler: () => ({
        json: { ...page(patients.slice(0, 1)), totalElements: patients.length, totalPages: patients.length },
      }),
    },
    { method: 'POST', pattern: /^\/patients$/, handler: () => ({ status: 201, json: patients[0] }) },
    { method: 'PUT', pattern: /^\/patients\/(\w+)$/, handler: () => ({ json: patients[0] }) },
    { method: 'POST', pattern: /^\/bed-assignments$/, handler: () => ({ status: 201, json: {} }) },
    { method: 'POST', pattern: /^\/bed-assignments\/(\w+)\/end$/, handler: () => ({ json: {} }) },
    {
      method: 'GET',
      pattern: /^\/patients\/(\w+)\/clinical-history$/,
      handler: () => ({ json: clinicalHistory(nurse) }),
    },
    {
      method: 'POST',
      pattern: /^\/patients\/(\w+)\/clinical-history\/entries$/,
      handler: () => ({ status: 201, json: {} }),
    },
    { method: 'PUT', pattern: /^\/patients\/(\w+)\/vital-signs$/, handler: () => ({ json: {} }) },
    { method: 'POST', pattern: /^\/patients\/(\w+)\/documents$/, handler: () => ({ status: 201, json: {} }) },
    {
      method: 'GET',
      pattern: /^\/patients\/(\w+)\/documents\/(\w+)\/content(\?download=true)?$/,
      handler: () => ({ text: 'Contenido de las notas', type: 'text/plain' }),
    },
    {
      method: 'GET',
      pattern: /^\/patients\/(\w+)\/clinical-history\.pdf$/,
      handler: () => ({ text: '%PDF-1.7', type: 'application/pdf' }),
    },
    {
      method: 'POST',
      pattern: /^\/qr-scans$/,
      handler: call => {
        const id = (call.body as { qrPublicId: string }).qrPublicId
        if (id === 'hospitalar://bed/demo-bed-22') return { json: scanResult(nurse) }
        if (id === 'hospitalar://bed/demo-bed-23')
          return {
            json: {
              outcome: 'AVAILABLE',
              scannedAt: '2026-12-08T12:00:00Z',
              bed: { visibleCode: 'BED-23', sector: 'Clínica médica', room: '202', status: 'AVAILABLE' },
            },
          }
        return problem(404, 'Identificador QR inválido')
      },
    },
    { method: 'GET', pattern: /^\/users\?size=100$/, handler: () => ({ json: page(users) }) },
    { method: 'POST', pattern: /^\/users$/, handler: () => ({ status: 201, json: users[0] }) },
    { method: 'PUT', pattern: /^\/users\/(\w+)$/, handler: () => ({ json: users[0] }) },
    { method: 'GET', pattern: /^\/audit-events\?size=100$/, handler: () => ({ json: page(auditEvents) }) },
    {
      method: 'POST',
      pattern: /^\/auth\/login$/,
      handler: call =>
        (call.body as { password: string }).password === 'Clave-Correcta-1'
          ? { json: { accessToken: 'token-nuevo', expiresAt: '2099-01-01T00:00:00Z' } }
          : problem(401, 'Usuario o contraseña incorrectos'),
    },
  ]

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input).replace(/^\/api\/v1/, '')
    const method = init.method ?? 'GET'
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : (init.body ?? undefined)
    const call: Call = { method, path, body }
    calls.push(call)
    for (const route of [...overrides, ...routes]) {
      const match = route.method === method ? path.match(route.pattern) : null
      if (!match) continue
      const reply = route.handler(call, match)
      const status = reply.status ?? 200
      if (reply.json !== undefined)
        return new Response(JSON.stringify(reply.json), { status, headers: { 'Content-Type': 'application/json' } })
      return new Response(reply.text ?? null, { status, headers: reply.type ? { 'Content-Type': reply.type } : {} })
    }
    return new Response(JSON.stringify({ detail: `Ruta no simulada: ${method} ${path}` }), { status: 500 })
  })

  return {
    calls,
    fetch: fetchMock,
    /** Pedidos que no son lecturas, en el orden en que se hicieron. */
    mutations: () => calls.filter(call => call.method !== 'GET'),
    override(method: string, pattern: RegExp, handler: Handler) {
      overrides.unshift({ method, pattern, handler })
    },
  }
}
