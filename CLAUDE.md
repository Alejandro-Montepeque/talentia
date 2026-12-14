# CLAUDE.md — talentia (monorepo front + back)

Contexto para trabajar en este repo. La especificación completa del producto vive en
[`docs/contexto.md`](docs/contexto.md) (documento maestro); esto es el resumen operativo.

## Qué es

**Talentia** es un SaaS de reclutamiento con IA para equipos internos de RH (multi-tenant,
datos aislados por empresa). El head hunter publica una plaza, recibe CVs por un link
público, y la IA **marca duplicados** y **puntúa cada CV con explicación** — la **decisión
final siempre es del head hunter**. Promesa: filtrar rápido, con un score que se justifica.
Moneda de referencia: **USD** (El Salvador está dolarizado).

## Arquitectura: 2 repos

- **`talentia`** (este repo) — monorepo TypeScript: **frontend + backend juntos**.
- **`talentia-ai`** — servicio de IA en Python/FastAPI, **repo aparte**
  (`C:\Users\alber\Documents\Personal\talentia-ai`). Se consume **por HTTP**, no se importa.

El backend llama a `talentia-ai` con `CV + rúbrica + tenant_id`; la IA **devuelve JSON** y el
backend lo persiste. La IA no escribe en la base del SaaS (su único dato propio es el vector
store). El contrato se integra por **OpenAPI**: `talentia-ai` publica su `openapi.json` y de
ahí se genera el cliente TS en `packages/ai-client`. Endpoints reales de la IA (sin prefijo
`/v1`): `/health`, `/extract`, `/score`, `/duplicates/check`, `/analyze`.

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | Next.js (App Router) · Tailwind · shadcn/ui |
| Backend | Node + TypeScript · **NestJS** (monolito modular) · Prisma |
| Base de datos | PostgreSQL (Cloud SQL) + pgvector · todo con `tenant_id` |
| Monorepo | **pnpm workspaces + Turborepo** |
| Auth + roles | Auth propio: NestJS + Passport + JWT + bcrypt (ver `docs/adr/0002`; Auth0 para SSO enterprise) |
| Pagos | Stripe Billing |
| Cola | Pub/Sub o Cloud Tasks |
| Hosting | Cloud Run (contenedores) |

## Estructura

```
talentia/
  apps/
    web/                 Next.js (App Router) — frontend
    api/                 NestJS — backend (monolito modular)
      src/
        modules/         un folder por dominio (patrón abajo)
        shared/
          tenant/        guard que filtra TODO por tenant_id
          database/      Prisma
          queue/         Pub/Sub
          config/
        main.ts
      prisma/schema.prisma
  packages/
    shared/              tipos y DTOs compartidos front↔back
    ai-client/           cliente tipado, generado del OpenAPI de talentia-ai
    config/              tsconfig / eslint / prettier base
  docs/
    contexto.md          documento maestro del producto
    adr/                 1 archivo por decisión de arquitectura
    design/              sistema de diseño + inventario de pantallas (para maquetar)
  .github/workflows/ci.yml
  turbo.json  pnpm-workspace.yaml
```

Módulos del backend: `auth` · `companies` (tenants) · `users` · `processes` (flujo + etapas por
tipo de puesto) · `vacancies` (cuelgan de un proceso) · `rubrics` (en la plaza) · `applications` ·
`scoring` · `duplicates` · `interviews` · `billing` · `notifications`.

**Modelo Proceso → Plaza:** el Admin RH define un **proceso** por tipo de puesto (p. ej.
"Desarrollo") = flujo + etapas, que la IA propone desde una descripción. Las **plazas se crean
dentro de un proceso** y cada plaza define **su propia rúbrica** (Backend y DevOps piden distinto).
Ver `docs/adr/0003` y `docs/design/`.

Patrón de cada módulo (igual en todos):
```
modules/vacancies/
  vacancies.module.ts        wiring (NestJS)
  vacancies.controller.ts    HTTP — solo entrada/salida
  vacancies.service.ts       lógica de dominio (no toca framework ni DB directo)
  vacancies.repository.ts    acceso a datos (Prisma)
  dto/                       request/response
  vacancies.service.spec.ts  tests del dominio
```

## Reglas no negociables

1. Dirección única por capa: `controller → service → repository`.
2. El dominio (`service`) no importa Prisma ni tipos HTTP directo — pasa por el `repository`.
3. Los módulos se hablan por el `service` público del otro, **nunca** leyendo sus tablas.
4. Cada módulo trae sus tests; el CI corre toda la batería en cada PR.
5. Migraciones **aditivas** (agregar, no borrar/renombrar en uso).
6. Una decisión de arquitectura = un ADR en `docs/adr`.
7. Backend e IA se integran por el **OpenAPI**, no por acoplamiento directo.

## Principios rectores (producto)

- **La IA ordena y explica; la persona decide.** Ningún agente descarta, agenda ni envía
  nada por su cuenta: todo queda como recomendación que el head hunter aprueba o rechaza.
- **Automatiza la ejecución, no la decisión.**
- **Autoservicio seguro:** lo que el usuario toca es **dato con barandales**; lo crítico
  (prompts, esquema de BD, aislamiento de tenants, integraciones, cómo se calcula el score)
  está **bloqueado**.
- **Aislamiento por tenant desde el día 1:** los CVs son datos personales de terceros; nunca
  cruzar datos entre empresas. Es legal, no solo técnico.

## Alcance del MVP (Fase 1)

Que un head hunter publique una plaza, reciba CVs por un link público y vea un ranking con
**score explicable** para decidir — de punta a punta.

**Entra:** multi-tenant + 2 roles (Admin RH, head hunter) · **procesos por tipo de puesto
(definición: descripción → etapas que la IA propone)** · plazas CRUD **dentro de un proceso** +
rúbrica obligatoria/deseable **en la plaza** · link público + página del candidato (nombre, correo,
teléfono, expectativa salarial, CV PDF) + storage · integración con `talentia-ai` (extracción +
scoring `hydrogen` + embeddings) · ranking con desglose y ver/descargar CV · duplicados
**Capa 1 (reglas)** + comparador de 2 CVs con decisión humana · aprobar/descartar · alertas ·
**1 plan de pago** (Stripe, sin excedente medido).

**Fuera (fases 2–3):** **ejecución** del pipeline multi-etapa (candidatos avanzando por las
etapas), autoagenda de entrevistas, duplicados IA (Capa 2), excedente medido, `neon`/`carbon`,
Enterprise, reportería, SSO. *(La **definición** del proceso y sus etapas sí entra al MVP.)*

**Tablas del MVP:** `companies`, `users`, `processes`, `process_stages`, `vacancies` (con
`process_id`), `rubric_criteria`, `applications`, `scores`, `score_breakdown`, `cv_embeddings`,
`duplicate_flags`, `plans`.

**Orden de construcción (8 hitos):** 1) base multi-tenant + auth + roles · 2) procesos (definir
proceso: descripción → etapas) · 3) plazas dentro de un proceso + link público + página del
candidato + storage · 4) `talentia-ai` (extracción + scoring + embeddings — ya iniciado) ·
5) ranking (end-to-end cerrado aquí) · 6) duplicados Capa 1 + comparador · 7) alertas ·
8) facturación (1 plan Stripe).

## Convenciones de trabajo

- Commits **en español, por feature**, **sin línea de atribución** a herramientas.
- Agregar una función = un módulo nuevo (o extender uno) siguiendo la plantilla, con tests.
