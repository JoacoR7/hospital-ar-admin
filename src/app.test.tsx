// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from './auth/AuthProvider'
import { createBackend, type Profile } from './test/fakeBackend'

const sessionKey = 'hospital-ar-local-session'

function renderApp(path: string, profile: Profile, { loggedIn = true } = {}) {
  const backend = createBackend(profile)
  vi.stubGlobal('fetch', backend.fetch)
  if (loggedIn)
    sessionStorage.setItem(sessionKey, JSON.stringify({ accessToken: 'token-demo', expiresAt: '2099-01-01T00:00:00Z' }))
  window.history.pushState({}, '', path)
  const user = userEvent.setup()
  render(
    <AuthProvider>
      <App />
    </AuthProvider>,
  )
  return { backend, user }
}

/** HTML de toda la página, con los ids generados por React normalizados. */
const html = () => document.body.innerHTML.replace(/:r[0-9a-z]+:/g, ':id:')
/**
 * jsdom no guarda en el formulario el archivo que elige user-event: el campo obligatorio queda vacío y FormData no lo
 * incluye. Se emula lo que hace el navegador: FormData toma el archivo elegido y el formulario se envía.
 */
function emulateFileSelection() {
  const NativeFormData = FormData
  vi.stubGlobal(
    'FormData',
    class extends NativeFormData {
      constructor(form?: HTMLFormElement) {
        super(form)
        form?.querySelectorAll<HTMLInputElement>('input[type=file]').forEach(input => {
          if (input.files?.[0]) this.set(input.name, input.files[0])
        })
      }
    },
  )
}
const row = (text: RegExp | string) => screen.getAllByRole('row').find(element => within(element).queryByText(text))!

let anchorClicks: HTMLAnchorElement[]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-08T12:00:00Z'))
  anchorClicks = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    anchorClicks.push(this)
  })
  vi.stubGlobal(
    'confirm',
    vi.fn(() => true),
  )
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  URL.createObjectURL = vi.fn(() => 'blob:simulado')
  URL.revokeObjectURL = vi.fn()
})

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('inicio de sesión', () => {
  it('pide usuario y contraseña, muestra el error del servidor y entra con credenciales válidas', async () => {
    const { backend, user } = renderApp('/', 'ROOT', { loggedIn: false })
    await screen.findByLabelText('Usuario')
    expect(html()).toMatchSnapshot()

    await user.type(screen.getByLabelText('Usuario'), 'root.demo')
    await user.type(screen.getByLabelText('Contraseña'), 'equivocada')
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Usuario o contraseña incorrectos')

    await user.clear(screen.getByLabelText('Contraseña'))
    await user.type(screen.getByLabelText('Contraseña'), 'Clave-Correcta-1')
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByText(/Hola, Rocío Admin/)).toBeTruthy()
    expect(backend.calls.filter(call => call.path === '/auth/login').map(call => call.body)).toEqual([
      { username: 'root.demo', password: 'equivocada', client: 'WEB' },
      { username: 'root.demo', password: 'Clave-Correcta-1', client: 'WEB' },
    ])
    expect(JSON.parse(sessionStorage.getItem(sessionKey)!).accessToken).toBe('token-nuevo')
  })

  it('avisa cuando el backend no responde', async () => {
    const { backend } = renderApp('/', 'ROOT')
    backend.override('GET', /^\/me$/, () => ({ status: 503, json: { detail: 'Servicio no disponible' } }))
    expect(await screen.findByText('Backend no disponible')).toBeTruthy()
    expect(screen.getByText('Servicio no disponible')).toBeTruthy()
  })

  it('bloquea a un usuario sin perfil', async () => {
    const { backend } = renderApp('/', 'ROOT')
    backend.override('GET', /^\/me$/, () => ({
      json: { userId: 'x', username: 'x', displayName: 'X', roles: [], permissions: [] },
    }))
    expect(await screen.findByText('Sin acceso')).toBeTruthy()
  })

  it('cierra la sesión cuando el servidor responde 401', async () => {
    const { backend } = renderApp('/beds', 'ROOT')
    backend.override('GET', /^\/beds/, () => ({ status: 401, json: {} }))
    expect(await screen.findByRole('button', { name: 'Iniciar sesión' })).toBeTruthy()
    expect(sessionStorage.getItem(sessionKey)).toBeNull()
  })

  it('cierra la sesión con el botón Salir', async () => {
    const { user } = renderApp('/', 'MEDICO')
    await user.click(await screen.findByRole('button', { name: /Salir/ }))
    expect(await screen.findByRole('button', { name: 'Iniciar sesión' })).toBeTruthy()
    expect(sessionStorage.getItem(sessionKey)).toBeNull()
  })
})

describe('navegación según el perfil', () => {
  const navigation = async () =>
    within(await screen.findByRole('navigation', { name: 'Navegación principal' }))
      .getAllByRole('link')
      .map(link => link.textContent)

  it('muestra al administrador todas las secciones', async () => {
    renderApp('/', 'ROOT')
    expect(await navigation()).toEqual([
      'Vista general',
      'Camas',
      'Pacientes',
      'Asignaciones',
      'Consulta QR',
      'Usuarios',
      'Auditoría',
    ])
  })

  it('oculta a enfermería las asignaciones y la administración', async () => {
    renderApp('/', 'ENFERMERO')
    expect(await navigation()).toEqual(['Vista general', 'Camas', 'Pacientes', 'Consulta QR'])
  })

  it.each([
    ['ENFERMERO', '/assignments'],
    ['MEDICO', '/users'],
    ['MEDICO', '/audit'],
    ['MEDICO', '/ruta-inexistente'],
  ] as const)('redirige a %s desde %s a la vista general', async (profile, path) => {
    renderApp(path, profile)
    expect(await screen.findByRole('heading', { name: 'Vista general' })).toBeTruthy()
    expect(window.location.pathname).toBe('/')
  })
})

describe('vista general', () => {
  it.each(['ROOT', 'ENFERMERO'] as const)('muestra el resumen del hospital a %s', async profile => {
    renderApp('/', profile)
    await screen.findByText('de ocupación total')
    expect(html()).toMatchSnapshot()
  })

  it('recorre todas las páginas de camas', async () => {
    const { backend } = renderApp('/', 'ROOT')
    const extra = {
      id: 'b5',
      visibleCode: 'BED-30',
      sector: 'Guardia',
      room: '1',
      status: 'AVAILABLE',
      qrVersion: 1,
      qrRotatedAt: '',
      version: 0,
    }
    backend.override('GET', /^\/beds\?size=100$/, () => ({
      json: { content: [], totalElements: 1, totalPages: 2, number: 0 },
    }))
    backend.override('GET', /^\/beds\?size=100&page=1$/, () => ({
      json: { content: [extra], totalElements: 1, totalPages: 2, number: 1 },
    }))
    expect(await screen.findByText('BED-30')).toBeTruthy()
    expect(backend.calls.map(call => call.path)).toContain('/beds?size=100&page=1')
  })

  it('permite reintentar cuando falla la carga', async () => {
    const { backend, user } = renderApp('/', 'ROOT')
    backend.override('GET', /^\/patients\?size=1$/, () => ({ status: 500, json: { detail: 'Error interno' } }))
    expect((await screen.findByRole('alert')).textContent).toContain('No pudimos actualizar el resumen. Error interno')
    const before = backend.calls.length
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(backend.calls.length).toBeGreaterThan(before))
  })
})

describe('camas', () => {
  it.each(['ROOT', 'MEDICO'] as const)('lista las camas para %s', async profile => {
    renderApp('/beds', profile)
    await screen.findByText('BED-25')
    expect(html()).toMatchSnapshot()
  })

  it('filtra por código, sector o habitación', async () => {
    const { user } = renderApp('/beds', 'ROOT')
    await screen.findByText('BED-25')
    await user.type(screen.getByLabelText('Buscar camas'), 'cardio')
    expect(screen.queryByText('BED-22')).toBeNull()
    expect(screen.getByText('BED-24')).toBeTruthy()
    await user.clear(screen.getByLabelText('Buscar camas'))
    await user.type(screen.getByLabelText('Buscar camas'), 'zzz')
    expect(screen.getByText('No encontramos camas con esa búsqueda')).toBeTruthy()
  })

  it('crea una cama', async () => {
    const { backend, user } = renderApp('/beds', 'ROOT')
    await screen.findByText('BED-25')
    await user.type(screen.getByLabelText('Código de cama'), 'BED-40')
    await user.type(screen.getByLabelText('Sector'), 'Guardia')
    await user.type(screen.getByLabelText('Habitación'), '12')
    await user.selectOptions(screen.getByLabelText('Estado'), 'OUT_OF_SERVICE')
    await user.click(screen.getByRole('button', { name: 'Crear cama' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'POST',
          path: '/beds',
          body: { visibleCode: 'BED-40', sector: 'Guardia', room: '12', status: 'OUT_OF_SERVICE' },
        },
      ]),
    )
  })

  it('edita una cama disponible y una ocupada', async () => {
    const { backend, user } = renderApp('/beds', 'ROOT')
    await screen.findByText('BED-25')
    await user.click(within(row('BED-23')).getByRole('button', { name: 'Editar' }))
    expect(screen.getByText('Editar cama BED-23')).toBeTruthy()
    await user.clear(screen.getByLabelText('Habitación'))
    await user.type(screen.getByLabelText('Habitación'), '210')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() => expect(backend.mutations()).toHaveLength(1))
    await waitFor(() => expect(screen.queryByText('Editar cama BED-23')).toBeNull())

    await user.click(within(row('BED-22')).getByRole('button', { name: 'Editar' }))
    expect((screen.getByLabelText('Estado') as HTMLSelectElement).disabled).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'PUT',
          path: '/beds/b2',
          body: { visibleCode: 'BED-23', sector: 'Clínica médica', room: '210', status: 'AVAILABLE', version: 2 },
        },
        {
          method: 'PUT',
          path: '/beds/b1',
          body: { visibleCode: 'BED-22', sector: 'Clínica médica', room: '201', status: 'OCCUPIED', version: 3 },
        },
      ]),
    )
  })

  it('cancela la edición', async () => {
    const { user } = renderApp('/beds', 'ROOT')
    await screen.findByText('BED-25')
    await user.click(within(row('BED-24')).getByRole('button', { name: 'Editar' }))
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByText('Registrar una cama')).toBeTruthy()
  })

  it('rota el QR sólo si se confirma', async () => {
    const { backend, user } = renderApp('/beds', 'ROOT')
    await screen.findByText('BED-25')
    vi.mocked(window.confirm).mockReturnValueOnce(false)
    await user.click(within(row('BED-24')).getByRole('button', { name: 'Rotar QR' }))
    expect(backend.mutations()).toEqual([])
    await user.click(within(row('BED-24')).getByRole('button', { name: 'Rotar QR' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([{ method: 'POST', path: '/beds/b3/qr-rotations', body: undefined }]),
    )
  })

  it('descarga y abre el QR', async () => {
    const { backend, user } = renderApp('/beds', 'MEDICO')
    await screen.findByText('BED-25')
    await user.click(within(row('BED-22')).getByRole('button', { name: 'Descargar QR' }))
    await waitFor(() => expect(anchorClicks.map(anchor => anchor.download)).toEqual(['hospital-ar-BED-22.svg']))

    const tab = {
      opener: {},
      closed: false,
      document: { title: '', body: { textContent: '' } },
      location: { replace: vi.fn() },
      close: vi.fn(),
    }
    vi.stubGlobal(
      'open',
      vi.fn(() => tab),
    )
    await user.click(within(row('BED-23')).getByRole('button', { name: 'Ver QR' }))
    await waitFor(() => expect(tab.location.replace).toHaveBeenCalledWith('blob:simulado'))
    expect(tab.opener).toBeNull()
    expect(tab.document.title).toBe('QR BED-23')
    expect(backend.calls.filter(call => call.path.endsWith('qr.svg')).map(call => call.path)).toEqual([
      '/beds/b1/qr.svg',
      '/beds/b2/qr.svg',
    ])

    vi.stubGlobal(
      'open',
      vi.fn(() => null),
    )
    await user.click(within(row('BED-23')).getByRole('button', { name: 'Ver QR' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Permití abrir pestañas emergentes para ver el QR.')
  })
})

describe('pacientes', () => {
  it.each(['MEDICO', 'ENFERMERO'] as const)('lista los pacientes para %s', async profile => {
    renderApp('/patients', profile)
    await screen.findByText('Sofía Herrera')
    expect(html()).toMatchSnapshot()
  })

  it('crea un paciente separando las listas por punto y coma', async () => {
    const { backend, user } = renderApp('/patients', 'MEDICO')
    await screen.findByText('Sofía Herrera')
    await user.type(screen.getByLabelText('Documento'), '35123456')
    await user.type(screen.getByLabelText('Nombre'), 'Tomás')
    await user.type(screen.getByLabelText('Apellido'), 'Acosta')
    fireEvent.change(screen.getByLabelText('Fecha de nacimiento'), { target: { value: '1988-03-15' } })
    await user.type(screen.getByLabelText('Sexo'), 'M')
    await user.type(screen.getByLabelText('Motivo de ingreso'), 'Fractura')
    await user.type(screen.getByLabelText('Patologías de base'), 'Asma; ; Rinitis ')
    await user.type(screen.getByLabelText('Tratamiento actual'), 'Ibuprofeno')
    await user.type(screen.getByLabelText('Frecuencia cardíaca'), '70 lpm')
    await user.click(screen.getByRole('button', { name: 'Crear paciente' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'POST',
          path: '/patients',
          body: {
            fictionalDocument: '35123456',
            givenName: 'Tomás',
            familyName: 'Acosta',
            birthDate: '1988-03-15',
            sex: 'M',
            admissionReason: 'Fractura',
            baseConditions: ['Asma', 'Rinitis'],
            vitalSigns: {
              heartRate: '70 lpm',
              bloodPressure: '',
              temperature: '',
              oxygenSaturation: '',
              respiratoryRate: '',
            },
            dailyEvolution: [],
            currentTreatment: ['Ibuprofeno'],
            indications: [],
            positiveStudies: [],
          },
        },
      ]),
    )
  })

  it('edita un paciente conservando sus datos', async () => {
    const { backend, user } = renderApp('/patients', 'MEDICO')
    await screen.findByText('Sofía Herrera')
    await user.click(within(row('Ana Pérez')).getByRole('button', { name: 'Editar paciente' }))
    expect(screen.getByText('Editar a Ana Pérez')).toBeTruthy()
    expect(html()).toMatchSnapshot()
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'PUT',
          path: '/patients/p1',
          body: {
            fictionalDocument: '30111222',
            givenName: 'Ana',
            familyName: 'Pérez',
            birthDate: '1970-04-12',
            sex: 'F',
            admissionReason: 'Neumonía',
            baseConditions: ['Hipertensión', 'Diabetes tipo 2'],
            vitalSigns: {
              heartRate: '82 lpm',
              bloodPressure: '130/85 mmHg',
              temperature: '36.8 °C',
              oxygenSaturation: '97 %',
              respiratoryRate: '',
            },
            dailyEvolution: ['Afebril'],
            currentTreatment: ['Amoxicilina'],
            indications: ['Control de saturación'],
            positiveStudies: ['Radiografía con infiltrado'],
            version: 5,
          },
        },
      ]),
    )
  })

  it('busca por nombre o documento', async () => {
    const { user } = renderApp('/patients', 'ENFERMERO')
    await screen.findByText('Sofía Herrera')
    await user.type(screen.getByLabelText('Buscar pacientes'), '2899')
    expect(screen.getByText('Martín Gómez')).toBeTruthy()
    expect(screen.queryByText('Ana Pérez')).toBeNull()
  })
})

describe('asignaciones', () => {
  it('muestra las asignaciones activas y sólo ofrece camas y pacientes libres', async () => {
    renderApp('/assignments', 'MEDICO')
    await screen.findByText('Finalizar estadía')
    const options = (label: string) =>
      within(screen.getByLabelText(label))
        .getAllByRole('option')
        .map(option => option.textContent)
    expect(options('Cama disponible')).toEqual([
      'Seleccioná una cama',
      'BED-23 · Clínica médica / 202',
      'BED-25 · Cardiología / 302',
    ])
    expect(options('Paciente')).toEqual(['Seleccioná un paciente', 'Martín Gómez', 'Sofía Herrera'])
    expect(html()).toMatchSnapshot()
  })

  it('asigna una cama y finaliza una estadía', async () => {
    const { backend, user } = renderApp('/assignments', 'MEDICO')
    await screen.findByText('Finalizar estadía')
    await user.selectOptions(screen.getByLabelText('Cama disponible'), 'b4')
    await user.selectOptions(screen.getByLabelText('Paciente'), 'p3')
    await user.click(screen.getByRole('button', { name: 'Asignar cama' }))
    await waitFor(() => expect(backend.mutations()).toHaveLength(1))
    await user.click(await screen.findByRole('button', { name: 'Finalizar estadía' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'POST',
          path: '/bed-assignments',
          body: { bedId: 'b4', patientId: 'p3', bedVersion: 0, patientVersion: 0 },
        },
        {
          method: 'POST',
          path: '/bed-assignments/a1/end',
          body: { assignmentVersion: 4, reason: 'Finalizada desde administración web' },
        },
      ]),
    )
  })

  it('muestra el error del servidor al asignar', async () => {
    const { backend, user } = renderApp('/assignments', 'MEDICO')
    backend.override('POST', /^\/bed-assignments$/, () => ({
      status: 409,
      json: { detail: 'La cama ya está ocupada' },
    }))
    await screen.findByText('Finalizar estadía')
    await user.selectOptions(screen.getByLabelText('Cama disponible'), 'b2')
    await user.selectOptions(screen.getByLabelText('Paciente'), 'p2')
    await user.click(screen.getByRole('button', { name: 'Asignar cama' }))
    expect((await screen.findByRole('alert')).textContent).toBe('La cama ya está ocupada')
  })
})

describe('consulta QR', () => {
  it('consulta un código y muestra la cama y el paciente', async () => {
    const { backend, user } = renderApp('/scan', 'MEDICO')
    await screen.findByLabelText('Código o identificador QR')
    expect(html()).toMatchSnapshot()
    await user.type(screen.getByLabelText('Código o identificador QR'), '  hospitalar://bed/demo-bed-22  ')
    await user.click(screen.getByRole('button', { name: /Consultar código/ }))
    await screen.findByText('Ana Pérez')
    expect(backend.mutations()).toEqual([
      { method: 'POST', path: '/qr-scans', body: { qrPublicId: 'hospitalar://bed/demo-bed-22' } },
    ])
    expect(screen.getByRole('link', { name: 'Ver la ficha completa del paciente' }).getAttribute('href')).toBe(
      '/patients/p1/record',
    )
    expect(html()).toMatchSnapshot()
  })

  it('informa una cama sin paciente y un código inválido', async () => {
    const { user } = renderApp('/scan', 'ENFERMERO')
    const input = await screen.findByLabelText('Código o identificador QR')
    await user.type(input, 'hospitalar://bed/demo-bed-23')
    await user.click(screen.getByRole('button', { name: /Consultar código/ }))
    expect(await screen.findByText('Esta cama no tiene un paciente asignado.')).toBeTruthy()
    await user.clear(input)
    await user.type(input, 'hospitalar://bed/otro')
    await user.click(screen.getByRole('button', { name: /Consultar código/ }))
    expect((await screen.findByRole('alert')).textContent).toBe('Identificador QR inválido')
  })
})

describe('historia clínica y archivos', () => {
  it.each(['MEDICO', 'ENFERMERO'] as const)('muestra la ficha a %s', async profile => {
    renderApp('/patients/p1/record', profile)
    await screen.findByText('Paciente estable.')
    expect(html()).toMatchSnapshot()
  })

  it('agrega una entrada con y sin fecha', async () => {
    const { backend, user } = renderApp('/patients/p1/record', 'ENFERMERO')
    await screen.findByText('Paciente estable.')
    await user.type(screen.getByLabelText('Título'), 'Control')
    await user.type(screen.getByLabelText('Nota de enfermería'), 'Sin novedades')
    await user.click(screen.getByRole('button', { name: 'Agregar entrada' }))
    expect(await screen.findByText('Entrada incorporada a la historia clínica.')).toBeTruthy()
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText('Nota de enfermería') as HTMLTextAreaElement).value).toBe('')

    // user-event no se entera del form.reset(): se vacían los campos para que no reutilice el texto anterior
    await user.clear(screen.getByLabelText('Título'))
    await user.clear(screen.getByLabelText('Nota de enfermería'))
    await user.type(screen.getByLabelText('Título'), 'Curación')
    fireEvent.change(screen.getByLabelText('Fecha y hora (opcional)'), { target: { value: '2026-12-07T08:30' } })
    await user.type(screen.getByLabelText('Nota de enfermería'), 'Herida limpia')
    await user.click(screen.getByRole('button', { name: 'Agregar entrada' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'POST',
          path: '/patients/p1/clinical-history/entries',
          body: { title: 'Control', body: 'Sin novedades', occurredAt: null },
        },
        {
          method: 'POST',
          path: '/patients/p1/clinical-history/entries',
          body: { title: 'Curación', body: 'Herida limpia', occurredAt: new Date('2026-12-07T08:30').toISOString() },
        },
      ]),
    )
  })

  it('actualiza los signos vitales con la versión de la ficha', async () => {
    const { backend, user } = renderApp('/patients/p1/record', 'ENFERMERO')
    await screen.findByText('Paciente estable.')
    const field = screen.getByLabelText('Frecuencia respiratoria', { selector: 'input' })
    await user.type(field, '18 rpm')
    await user.click(screen.getByRole('button', { name: 'Guardar signos vitales' }))
    expect(await screen.findByText('Signos vitales actualizados.')).toBeTruthy()
    expect(backend.mutations()).toEqual([
      {
        method: 'PUT',
        path: '/patients/p1/vital-signs',
        body: {
          heartRate: '82 lpm',
          bloodPressure: '130/85 mmHg',
          temperature: '36.8 °C',
          oxygenSaturation: '97 %',
          respiratoryRate: '18 rpm',
          version: 7,
        },
      },
    ])
  })

  it('valida el tamaño y sube un archivo', async () => {
    emulateFileSelection()
    const { backend, user } = renderApp('/patients/p1/record', 'MEDICO')
    await screen.findByText('Paciente estable.')
    const input = screen.getByLabelText('Archivo') as HTMLInputElement
    const form = input.closest('form')!
    await user.upload(
      input,
      new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'grande.pdf', { type: 'application/pdf' }),
    )
    fireEvent.submit(form)
    expect((await screen.findByRole('alert')).textContent).toBe('El archivo supera los 10 MB.')
    expect(backend.mutations()).toEqual([])

    await user.upload(input, new File(['hola'], 'informe.txt', { type: 'text/plain' }))
    await user.selectOptions(screen.getByLabelText('Tipo de documento'), 'CLINICAL_HISTORY')
    await user.type(screen.getByLabelText('Descripción (opcional)'), 'Informe')
    fireEvent.submit(form)
    expect(await screen.findByText('Archivo guardado y disponible para este paciente.')).toBeTruthy()
    const [upload] = backend.mutations()
    expect(upload.path).toBe('/patients/p1/documents')
    const data = upload.body as FormData
    expect((data.get('file') as File).name).toBe('informe.txt')
    expect(data.get('category')).toBe('CLINICAL_HISTORY')
    expect(data.get('description')).toBe('Informe')
  })

  it('previsualiza y descarga un archivo', async () => {
    const { backend, user } = renderApp('/patients/p1/record', 'MEDICO')
    await screen.findByText('Paciente estable.')
    const card = screen.getByText('notas.txt').closest('article')!
    await user.click(within(card).getByRole('button', { name: 'Ver archivo' }))
    expect(await screen.findByText('Contenido de las notas')).toBeTruthy()
    expect(html()).toMatchSnapshot()
    await user.click(within(card).getByRole('button', { name: 'Descargar' }))
    await waitFor(() => expect(anchorClicks.map(anchor => anchor.download)).toEqual(['notas.txt']))
    expect(backend.calls.map(call => call.path)).toContain('/patients/p1/documents/d1/content?download=true')
  })

  it('exporta la historia en PDF', async () => {
    const { user } = renderApp('/patients/p1/record', 'MEDICO')
    await screen.findByText('Paciente estable.')
    await user.click(screen.getByRole('button', { name: 'Descargar PDF' }))
    expect(await screen.findByText('Historia clínica descargada en PDF.')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Compartir PDF' }))
    expect(await screen.findByText('PDF descargado. Podés adjuntarlo para compartirlo.')).toBeTruthy()
    expect(anchorClicks.map(anchor => anchor.download)).toEqual([
      'historia-clinica-30111222.pdf',
      'historia-clinica-30111222.pdf',
    ])
  })
})

describe('usuarios', () => {
  it('lista, crea y modifica usuarios', async () => {
    const { backend, user } = renderApp('/users', 'ROOT')
    await screen.findByText('enfermero.luna')
    expect(html()).toMatchSnapshot()
    await user.type(screen.getByLabelText('Usuario'), 'm.garcia')
    await user.type(screen.getByLabelText('Nombre visible'), 'María García')
    await user.type(screen.getByLabelText('Clave temporal'), 'Temporal-2026!')
    await user.selectOptions(screen.getByLabelText('Rol de acceso'), 'ENFERMERO')
    await user.click(screen.getByRole('button', { name: 'Crear usuario' }))
    await waitFor(() => expect(backend.mutations()).toHaveLength(1))
    await waitFor(() =>
      expect((screen.getByLabelText('Rol de medico.rivas') as HTMLSelectElement).disabled).toBe(false),
    )
    await user.selectOptions(screen.getByLabelText('Rol de medico.rivas'), 'ROOT')
    await waitFor(() => expect(backend.mutations()).toHaveLength(2))
    await waitFor(() =>
      expect((within(row('enfermero.luna')).getByRole('button') as HTMLButtonElement).disabled).toBe(false),
    )
    await user.click(within(row('enfermero.luna')).getByRole('button', { name: 'Habilitar' }))
    await waitFor(() =>
      expect(backend.mutations()).toEqual([
        {
          method: 'POST',
          path: '/users',
          body: {
            username: 'm.garcia',
            displayName: 'María García',
            initialPassword: 'Temporal-2026!',
            roles: ['ENFERMERO'],
          },
        },
        {
          method: 'PUT',
          path: '/users/u2',
          body: { displayName: 'Martina Rivas', enabled: true, roles: ['ROOT'], version: 2 },
        },
        {
          method: 'PUT',
          path: '/users/u3',
          body: { displayName: 'Lucas Luna', enabled: true, roles: ['ENFERMERO'], version: 3 },
        },
      ]),
    )
  })
})

describe('auditoría', () => {
  it('lista los eventos y los vuelve a consultar', async () => {
    const { backend, user } = renderApp('/audit', 'ROOT')
    await screen.findByText('corr-2')
    expect(html()).toMatchSnapshot()
    await user.click(screen.getByRole('button', { name: 'Actualizar registros' }))
    await waitFor(() => expect(backend.calls.filter(call => call.path === '/audit-events?size=100')).toHaveLength(2))
  })
})
