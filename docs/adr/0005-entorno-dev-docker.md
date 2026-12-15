# ADR 0005 — Entorno de desarrollo en Docker (db + api + web)

- **Estado:** aceptada
- **Fecha:** 2026-12-15

## Contexto

Hasta ahora `docker-compose` solo levantaba la base (pgvector) y el api/web se corrían nativos.
Eso obliga a cada persona a tener la versión correcta de Node, pnpm y las dependencias nativas
(bcrypt, Prisma/openssl) en su máquina — una barrera para quien dé **mantenimiento o soporte** y
una fuente de "en mi máquina sí funciona". El objetivo del stack es Cloud Run (contenedores), así
que acercar el dev a ese modelo reduce sorpresas.

## Decisión

El stack de desarrollo se levanta **completo en Docker** con un solo `pnpm docker:up`
(`docker compose up`): `db` + `api` + `web`. Cualquiera con Docker lo corre sin instalar Node.

- **Un Dockerfile raíz multi-stage** (`base → deps → api-dev / web-dev`). `deps` instala todo el
  workspace con pnpm (versión fijada por `corepack prepare pnpm@9.15.0`) y **compila
  `@talentia/shared`** dentro de la imagen, así el entorno es reproducible desde un clon limpio.
- **Hot-reload:** el código se monta por bind-mount (`.:/app`); `node_modules` de cada paquete y
  `packages/shared/dist` se **sombrean con volúmenes** para que el host (Windows) no pise lo que la
  imagen instaló/compiló para Linux. En Windows los watchers necesitan *polling*
  (`WATCHPACK_POLLING`, `CHOKIDAR_USEPOLLING`), ya puesto en el compose.
- **Arranque del api:** `prisma generate && prisma migrate deploy && prisma db seed && dev`, para
  que la DB quede lista sin pasos manuales.
- **Red:** dentro de compose el api llega a la DB por el host `db`; `NEXT_PUBLIC_API_URL` apunta a
  `http://localhost:3001` porque lo consume el **navegador** (no el contenedor).

Se mantiene el **flujo nativo** como alternativa para iterar rápido (ver Consecuencias):
`pnpm db:up` (solo la DB) + `pnpm dev`.

## Consecuencias

- **A favor:** un comando levanta todo; paridad de runtime con producción; sin dependencia de la
  versión local de Node; onboarding/soporte triviales.
- **En contra (lo asumimos):** en Windows el HMR vía polling es más lento que nativo; cambiar
  dependencias o el código de `@talentia/shared` exige reconstruir la imagen (`pnpm docker:build`).
  Por eso se conserva el flujo nativo para quien priorice velocidad de iteración.
- **Pendiente (hito de deploy):** stages `build`/`prod` en el Dockerfile para imágenes delgadas de
  Cloud Run (sin devDependencies, código ya compilado). Este ADR cubre solo el entorno de dev.
