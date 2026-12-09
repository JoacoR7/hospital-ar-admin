# Hospital AR — Panel web de administración

## ¿Qué es Hospital AR?

Hospital AR permite consultar la información de un paciente internado usando **realidad aumentada**. Cada cama tiene pegado un código QR. Un médico o enfermero apunta la cámara del celular a ese código y la app móvil muestra, **sobre el QR y en el espacio real**, una tarjeta 3D con los datos del paciente que ocupa la cama.

El sistema tiene tres piezas:

```
        Panel web (este repo)                 Servidor                  App móvil de RA
  ┌──────────────────────────────┐      ┌──────────────────┐      ┌──────────────────────┐
  │ Cargar pacientes y camas     │      │ Guarda los datos │      │ Escanea el QR de la  │
  │ Asignar un paciente a cama   │ ───▶ │ y decide quién   │ ◀─── │ cama y muestra la    │
  │ Imprimir los QR              │      │ puede ver qué    │      │ ficha en 3D sobre él │
  │ Historia clínica y archivos  │      └──────────────────┘      └──────────────────────┘
  └──────────────────────────────┘
```

- **Panel web** (este repositorio): es donde el personal **prepara y mantiene la información** que después se ve en realidad aumentada.
- **Servidor** (`hospital-ar-backend`): guarda los datos y aplica los permisos de cada perfil.
- **App móvil** (`hospital-ar-android`): realiza la experiencia de realidad aumentada en la cama del paciente.

## El rol del panel en la experiencia de RA

La realidad aumentada sólo puede mostrar lo que el sistema sabe. El panel es el punto de partida de todo el flujo:

1. Se **registra cada cama** y el sistema le genera un código QR único.
2. Se **descarga e imprime el QR** (en PNG o SVG) y se pega en la cama. El código impreso no contiene datos del paciente, sólo un identificador que el servidor sabe interpretar.
3. Se **cargan los pacientes** con sus datos clínicos.
4. Se **asigna un paciente a una cama**. Desde ese momento, quien escanee el QR con la app verá a ese paciente.
5. A lo largo de la internación se actualizan los signos vitales, la evolución y la historia clínica. Cada escaneo posterior muestra la información nueva, sin necesidad de reimprimir el código.

Si se cambia a un paciente de cama, basta con modificar la asignación: el QR físico sigue siendo el mismo y la tarjeta en RA pasa a mostrar al paciente nuevo.

## Qué permite hacer

| Sección | Para qué sirve |
|---|---|
| **Vista general** | Resumen de la ocupación de camas y accesos rápidos a las tareas frecuentes. |
| **Camas** | Registrar camas, ver su estado (disponible, ocupada, fuera de servicio), descargar su QR y **rotarlo** si el código impreso se perdió o se filtró: se genera uno nuevo y el anterior deja de funcionar. |
| **Pacientes** | Cargar y editar los datos clínicos: motivo de internación, patologías, alergias, signos vitales, tratamiento, indicaciones, evolución y estudios. |
| **Asignaciones** | Vincular pacientes con camas y finalizar internaciones. |
| **Historia clínica y archivos** | Agregar entradas fechadas y firmadas, adjuntar estudios (PDF, imágenes o texto, hasta 10 MB), previsualizarlos y exportar la historia completa en PDF. |
| **Consulta QR** | Ver desde la computadora la misma información que mostraría la app al escanear un código. Útil para verificar una cama sin usar el celular. |
| **Usuarios** | Dar de alta al personal y asignarle su perfil. |
| **Auditoría** | Consultar el registro de acciones importantes: quién escaneó, modificó o consultó qué y cuándo. |

## Perfiles de usuario

El panel se adapta al perfil de quien inicia sesión y muestra sólo las secciones que le corresponden. Los permisos reales los aplica el servidor, así que ocultar una opción en pantalla no es la única barrera.

| Perfil | Qué puede hacer en el panel |
|---|---|
| **Administrador** | Gestiona usuarios, camas y códigos QR, y consulta la auditoría. También puede hacer todo lo que hace un médico. |
| **Médico** | Gestiona pacientes y asignaciones, ve la ficha completa, escribe en la historia clínica, adjunta estudios y exporta el PDF. |
| **Enfermero** | Ve los datos generales del paciente, registra signos vitales y notas de enfermería. No ve estudios, asignaciones ni la exportación en PDF. |

## Cómo está construido

Es una aplicación web de una sola página (SPA) construida con **React** y **TypeScript**, empaquetada con **Vite** y con componentes visuales de **CoreUI**. Toda la información la obtiene del servidor mediante su API.

- **Modo local:** se inicia sesión con usuario y contraseña del servidor local. La sesión dura mientras la pestaña esté abierta y se cierra al salir, al cerrar el navegador o al reiniciar el servidor.
- **Modo producción:** el inicio de sesión se delega en **Keycloak**, un servidor de identidad estándar (OpenID Connect con PKCE). Se activa definiendo `VITE_LOCAL_MODE=false` y las variables `VITE_KEYCLOAK_*`.

## Ejecución local

Requisitos: Node.js y el servidor (`hospital-ar-backend`) en marcha en el puerto 8080.

```powershell
npm ci
npm.cmd run dev
```

Abrir `http://localhost:3000`. Las llamadas a `/api` se redirigen automáticamente al servidor local.

### Usuarios de prueba

| Usuario | Contraseña | Perfil |
|---|---|---|
| `root.demo` | `RootDemo-2026!` | Administrador |
| `medico.rivas`, `medico.molina`, `medico.sosa` | `MedicoDemo-2026!` | Médico |
| `enfermero.luna` | `EnfermeroDemo-2026!` | Enfermero |

### Pruebas y compilación

```powershell
npm test               # pruebas automáticas
npm.cmd run build      # verificación de tipos y compilación para producción
npm audit --omit=dev   # revisión de vulnerabilidades en dependencias
```
