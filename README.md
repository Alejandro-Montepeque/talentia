# Talentia

SaaS de reclutamiento con IA para equipos internos de RH. El head hunter publica una plaza,
recibe CVs por un link público, y la IA **marca duplicados** y **puntúa cada CV con
explicación** — la decisión final siempre es del head hunter.

Este repo es el **monorepo de producto** (frontend + backend TypeScript). El servicio de IA
vive aparte en el repo **`talentia-ai`** (Python/FastAPI) y se consume por HTTP.

## Arquitectura (2 repos)

- **`talentia`** (este repo) — Next.js (`apps/web`) + NestJS (`apps/api`), pnpm + Turborepo.
- **`talentia-ai`** — servicio de IA en Python. Integración por **OpenAPI**: su `openapi.json`
  genera el cliente tipado en `packages/ai-client`.

```
apps/web   Next.js (frontend)
apps/api   NestJS (backend, monolito modular, multi-tenant por tenant_id)
packages/  shared · ai-client · config
docs/      contexto.md (documento maestro) · adr/ · design/ (sistema de diseño + pantallas)
```

## Documentación

- **[docs/contexto.md](docs/contexto.md)** — documento maestro del producto (visión, stack,
  negocio, roadmap, alcance del MVP).
- **[docs/design/](docs/design/)** — sistema de diseño (tokens, tipografía, componentes) e
  inventario de pantallas, para maquetar el frontend. Mockups en el canvas de diseño.
- **[docs/adr/](docs/adr/)** — decisiones de arquitectura (incluye el modelo Proceso → Plaza).
- **[CLAUDE.md](CLAUDE.md)** — contexto y convenciones para desarrollar en este repo.

## Estado

Andamiaje del monorepo montado + **hito 1 (base multi-tenant + auth + roles)**: registro de
empresa (tenant) con Admin RH, login con **JWT propio**, invitación de usuarios y aislamiento
por `tenant_id`. El servicio de IA (`talentia-ai`) ya está iniciado aparte.

**Diseño:** las pantallas del MVP están maquetadas en el canvas de diseño y documentadas en
[docs/design/](docs/design/) (listas para llevar a `apps/web`). Modelo del producto: **Proceso
(flujo + etapas por tipo de puesto) → Plaza (rúbrica propia)** — ver
[docs/adr/0003](docs/adr/0003-modelo-proceso-plaza.md).

## Desarrollo local

```bash
pnpm install
docker compose up -d                 # Postgres + pgvector en :5432
cp apps/api/.env.example apps/api/.env
pnpm --filter @talentia/api prisma migrate dev   # crea las tablas
pnpm --filter @talentia/api prisma db seed       # plan base del MVP
pnpm dev                             # api :3001 · web :3000
```

- **web:** http://localhost:3000 — registro, login y panel.
- **api:** http://localhost:3001/api — `GET /api/health`, `POST /api/auth/register-company`,
  `POST /api/auth/login`, `GET /api/auth/me`, `GET/POST/PATCH /api/users`, `GET/PATCH /api/companies/me`.

## Stack

Next.js · Tailwind · shadcn/ui · NestJS · Prisma · PostgreSQL + pgvector · pnpm + Turborepo ·
**Auth propio (JWT)** · Stripe · Google Cloud (Cloud Run). Moneda: **USD**.
