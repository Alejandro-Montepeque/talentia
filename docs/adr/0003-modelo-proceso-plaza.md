# ADR 0003 — Modelo Proceso → Plaza (procesos por tipo de puesto en el MVP)

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Afecta:** `docs/contexto.md` (§6, §12.1) — sube al MVP la *definición* de procesos, que el
  documento original ubicaba en Fase 2.

## Contexto

Al diseñar las pantallas del MVP surgió que la rúbrica no puede vivir "una sola vez por tipo de
puesto": un área como **Desarrollo** agrupa puestos muy distintos (Backend, Frontend, DevOps) y
a cada uno se le pide algo diferente. A la vez, el equipo de RH piensa su operación en
**procesos por tipo de puesto** ("Desarrollo", "Planta", "Comercial"): primero se define el
proceso y luego se abren plazas dentro de él.

El documento maestro ya contemplaba "plantillas de flujo por tipo de puesto"
([contexto.md:25](../contexto.md), [:82](../contexto.md)), pero las ubicaba enteras en **Fase 2**
(constructor de flujos). El MVP original definía la rúbrica en la plaza por formulario y dejaba
los flujos fuera.

## Decisión

Se adopta un modelo de **dos niveles** y se sube al MVP la **definición** de procesos:

1. **Proceso** (por tipo de puesto): lo define el **Admin RH**. Contiene nombre, categoría, una
   **descripción en lenguaje natural** y un **flujo de etapas** (p. ej. Recepción → Filtro IA →
   Prueba técnica → Entrevista → Oferta). La IA **propone** las etapas desde la descripción; el
   humano las aprueba y edita. **El proceso NO contiene rúbrica.**
2. **Plaza** (por puesto concreto): se crea **dentro de** un proceso (regla dura: sin proceso no
   hay plaza). La plaza **hereda el flujo de etapas** del proceso y define **su propia rúbrica**
   (obligatorias/deseables); la IA la propone desde la descripción de la plaza y el head hunter
   la ajusta. El scoring de cada CV corre contra la rúbrica **de la plaza**.

Alcance en el MVP: entra la **definición** del proceso (descripción + etapas) y la relación
plaza→proceso. Queda fuera la **ejecución** del pipeline multi-etapa (candidatos avanzando por
las etapas) y la autoagenda de entrevistas → Fase 2–3.

### Datos

- Nuevas tablas en el MVP: `processes` y `process_stages` (son las antiguas `flow_templates` /
  `flow_steps`, ahora solo en su definición).
- `vacancies` gana `process_id` (FK, obligatorio). `rubric_criteria` sigue colgando de la plaza.
- Siguen fuera del MVP: `candidate_flow_state`, `interviews` (ejecución del pipeline).

## Consecuencias

- **A favor:** refleja cómo piensa RH; una rúbrica adecuada por puesto (no una genérica por
  área); el flujo se define una vez y se reutiliza; encaja con "la IA propone, el humano decide".
- **En contra (lo asumimos):** el MVP crece — hay que construir CRUD de procesos + etapas y la
  dependencia plaza→proceso antes de poder crear plazas. Se refleja en el orden de construcción
  (nuevo hito 2 "Procesos").
- **Una sola rúbrica:** vive en la plaza. No hay "rúbrica base" en el proceso (se evaluó y se
  descartó por redundante y por no servir a puestos heterogéneos del mismo proceso).
- El diseño de estas pantallas está maquetado en el canvas de diseño (ver `docs/design/`).
