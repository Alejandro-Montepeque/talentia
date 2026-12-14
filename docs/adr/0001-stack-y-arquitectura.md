# ADR 0001 — Stack y arquitectura base

- **Estado:** aceptada
- **Fecha:** 2026-12-14

## Contexto

Arrancamos la construcción del monorepo `talentia` (frontend + backend TypeScript). El
servicio de IA vive aparte en `talentia-ai` (Python). Hay que fijar el stack y la estructura
antes de escribir el primer hito del MVP.

## Decisión

- **Monorepo** con **pnpm workspaces + Turborepo**: `apps/web` (Next.js App Router), `apps/api`
  (NestJS, monolito modular), `packages/shared`, `packages/ai-client`, `packages/config`.
- **Backend:** NestJS + Prisma sobre **PostgreSQL** (con pgvector, que se habilita al llegar
  `cv_embeddings` en el hito 3). Patrón por módulo `controller → service → repository`.
- **Frontend:** Next.js + Tailwind + componentes estilo shadcn/ui.
- **Aislamiento por tenant desde el día 1:** todo dato de negocio cuelga de `companyId`.
- **Integración backend ↔ IA por OpenAPI** (nunca acoplamiento directo): `talentia-ai` publica
  su `openapi.json` y de ahí se genera `packages/ai-client`.
- **DB local** por Docker Compose con la imagen `pgvector/pgvector:pg16`.

## Consecuencias

- Tipos compartidos front↔back vía `packages/shared`.
- CI (`.github/workflows/ci.yml`) corre lint + typecheck + test + build en cada PR.
- Cada decisión de arquitectura futura = un ADR nuevo en `docs/adr` (regla #6).
