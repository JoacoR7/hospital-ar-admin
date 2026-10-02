# Hospital AR Admin

Panel administrativo de Hospital AR desarrollado con React, TypeScript, Vite y CoreUI. Incluye autenticación OIDC con PKCE y pantallas para camas, pacientes, asignaciones, usuarios y auditoría.

## Desarrollo local

El modo local viene habilitado por defecto y entra directamente como `local.root`; no necesita Keycloak.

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
