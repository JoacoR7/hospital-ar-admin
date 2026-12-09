# Hospital AR — Panel web de administración

Panel web del sistema Hospital AR. La descripción general del sistema, sus componentes, los perfiles y los usuarios de prueba están en el README de [`hospital-ar-backend`](https://github.com/JoacoR7/hospital-ar-backend).

## El rol del panel en la experiencia de RA

La realidad aumentada sólo puede mostrar lo que el sistema sabe. El panel es donde el personal **prepara y mantiene esa información**, y es el punto de partida de todo el flujo:

1. Se **registra cada cama** y el sistema le genera un código QR único.
2. Se **descarga e imprime el QR** (en PNG o SVG) y se pega en la cama.
3. Se **cargan los pacientes** con sus datos clínicos.
4. Se **asigna un paciente a una cama**. Desde ese momento, quien escanee el QR con la app verá a ese paciente.
5. A lo largo de la internación se actualizan los signos vitales, la evolución y la historia clínica. Cada escaneo posterior muestra la información nueva, sin necesidad de reimprimir el código.

## Qué permite hacer

| Sección | Para qué sirve |
|---|---|
| **Vista general** | Resumen de la ocupación de camas y accesos rápidos a las tareas frecuentes. |
| **Camas** | Registrar camas, ver su estado (disponible, ocupada, fuera de servicio), descargar su QR y **rotarlo** si el código impreso se perdió o se filtró. |
| **Pacientes** | Cargar y editar los datos clínicos: motivo de internación, patologías, alergias, signos vitales, tratamiento, indicaciones, evolución y estudios. |
| **Asignaciones** | Vincular pacientes con camas y finalizar internaciones. |
| **Historia clínica y archivos** | Agregar entradas fechadas y firmadas, adjuntar estudios (PDF, imágenes o texto, hasta 10 MB), previsualizarlos y exportar la historia completa en PDF. |
| **Consulta QR** | Ver desde la computadora la misma información que mostraría la app al escanear un código. Útil para verificar una cama sin usar el celular. |
| **Usuarios** | Dar de alta al personal y asignarle su perfil. |
| **Auditoría** | Consultar el registro de acciones importantes: quién escaneó, modificó o consultó qué y cuándo. |

## Perfiles

El panel muestra sólo las secciones que corresponden al perfil de quien inicia sesión: **Usuarios** y **Auditoría** son exclusivas del administrador, y enfermería no ve **Asignaciones**, los estudios ni la exportación en PDF. Ocultar una opción es sólo una ayuda visual: los permisos los aplica el servidor.

## Cómo está construido

Es una aplicación web de una sola página (SPA) construida con **React** y **TypeScript**, empaquetada con **Vite** y con componentes visuales de **CoreUI**. Toda la información la obtiene del servidor mediante su API.

- **Modo local:** se inicia sesión con usuario y contraseña del servidor local. La sesión dura mientras la pestaña esté abierta y se cierra al salir, al cerrar el navegador o al reiniciar el servidor.
- **Modo producción:** el inicio de sesión se hace contra Keycloak con OpenID Connect y PKCE. Se activa definiendo `VITE_LOCAL_MODE=false` y las variables `VITE_KEYCLOAK_*`.

## Cómo está organizado el código

El código de `src/` sigue la misma separación en capas que el servidor. Las pantallas nunca llaman al servidor directamente: lo hacen a través de un hook propio, y ese hook usa la capa `api/`.

| Carpeta | Qué contiene | Equivalente en el servidor |
|---|---|---|
| `types/` | Las estructuras de datos de cada tema: camas, pacientes, asignaciones, historia clínica, usuarios y auditoría. | Modelo |
| `api/` | Las llamadas al servidor, un módulo por recurso. Se encarga del token de acceso y de los mensajes de error. | Persistencia |
| `features/` | Una carpeta por pantalla. Cada una tiene un hook con el estado y las acciones (cargar y guardar datos) y los componentes visuales que la forman: la página, sus formularios y sus tablas. | Servicios y vista |
| `shared/` | Componentes, hooks y utilidades que usan varias pantallas, como los encabezados, las insignias de estado o el formato de fechas. | — |
| `auth/` | El inicio de sesión y los permisos de cada perfil. | Seguridad |
| `app/` | La carga del perfil, las rutas y el diseño general con el menú lateral. | — |

Así, cambiar cómo se ve una pantalla no afecta la forma en que se obtienen los datos, y un cambio en la API del servidor se resuelve en un único lugar.

## Ejecución local

Requisitos: Node.js y el servidor (`hospital-ar-backend`) en marcha en el puerto 8080.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abrir `http://localhost:3000` e ingresar con alguno de los usuarios de prueba. Las llamadas a `/api` se redirigen automáticamente al servidor local.

### Pruebas y compilación

Las pruebas recorren cada pantalla como lo haría un usuario: inician sesión con cada perfil, completan formularios y presionan botones. En lugar del servidor usan uno simulado, por lo que no hace falta tener el backend en marcha. Además de lo que se ve en pantalla, verifican qué pedidos se envían al servidor y con qué datos.

```powershell
npm.cmd test             # pruebas automáticas
npm.cmd run build        # verificación de tipos y compilación para producción
npm.cmd run lint         # revisión del código con ESLint
npm.cmd run format       # formato automático del código con Prettier
npm.cmd audit --omit=dev # revisión de vulnerabilidades en dependencias
```

`npm.cmd run format:check` comprueba el formato sin modificar los archivos.
