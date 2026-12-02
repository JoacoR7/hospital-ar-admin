# Hospital AR Admin

Panel administrativo de Hospital AR desarrollado con React, TypeScript, Vite y CoreUI. Incluye autenticación OIDC con PKCE y pantallas para camas, pacientes, asignaciones, usuarios y auditoría.

## Historia clínica y archivos

En **Pacientes**, pulsar **Historia y archivos**. La ficha permite agregar entradas fechadas, cargar PDF/JPG/PNG/TXT de hasta 10 MB, clasificarlos como estudio, historia clínica u otro archivo, previsualizarlos y descargarlos. También se puede acceder desde el resultado de una consulta QR.

**Descargar PDF** exporta los datos clínicos y todas las entradas de la historia. **Compartir PDF** abre la función de compartir del navegador cuando admite archivos; si no está disponible, descarga el PDF para adjuntarlo desde otra aplicación. No crea un enlace público ni envía automáticamente el documento a un destinatario.

## Desarrollo

El modo local viene habilitado por defecto y no necesita Keycloak: se ingresa con usuario y contraseña del backend local (`root.demo`, `medico.rivas`, `enfermero.luna`; ver el README del backend). La sesión se guarda en la pestaña y termina al cerrar sesión, al cerrar el navegador o al reiniciar el backend. Las pantallas se adaptan al perfil (por ejemplo, enfermería no ve Asignaciones, PDF ni estudios), pero los permisos los aplica el backend.

```powershell
npm ci
npm test
npm.cmd run dev
```

Abrir `http://localhost:3000`. Vite redirige las llamadas `/api` al backend local en el puerto `8080`.

Para usar nuevamente Keycloak, definir `VITE_LOCAL_MODE=false` junto con las variables `VITE_KEYCLOAK_*`.

## Verificación

```powershell
npm.cmd run build
npm audit --omit=dev
```

> Prototipo académico con datos ficticios. No usar con información clínica real.
