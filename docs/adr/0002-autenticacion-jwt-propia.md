# ADR 0002 — Autenticación propia con JWT (en vez de Firebase Auth)

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Reemplaza:** la elección de Firebase Auth que aparecía en `docs/contexto.md` (§2, §8.1).

## Contexto

El documento maestro proponía **Firebase Auth** por ser nativo de Google Cloud y managed. Al
iniciar el hito 1 se revisó la decisión: queremos el `tenant_id` y los roles 100% en nuestra
base, control total del flujo y cero dependencia de un proveedor de identidad externo para el
MVP.

## Decisión

Autenticación **propia** en el backend:

- **NestJS + Passport + JWT** (`@nestjs/jwt`, `passport-jwt`) + **bcrypt** para el hash de
  contraseñas.
- El JWT lleva los claims `sub` (userId), `tenantId` (companyId), `role` y `email`.
- Guard global `JwtAuthGuard` (rutas abiertas con `@Public()`), más `RolesGuard` para
  `@Roles(...)`. El `tenantId` sale del token y alimenta el aislamiento por tenant.
- `users` y `companies` viven en PostgreSQL vía Prisma.

## Consecuencias

- **A favor:** control total, sin vendor lock-in, `tenant_id`/roles junto a los datos, fácil de
  testear.
- **En contra (lo asumimos):** nosotros manejamos contraseñas, reset, verificación de correo y
  rotación de secretos. Hay que cuidar el almacenamiento del secreto JWT y el hardening.
- **SSO enterprise** (Auth0 / OIDC) queda como opción de una fase posterior; no bloquea el MVP.
- Firebase Auth queda descartado para el MVP.
