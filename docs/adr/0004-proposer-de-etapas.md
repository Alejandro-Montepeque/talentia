# ADR 0004 — Propuesta de etapas por heurística local (constructor de flujos en el MVP)

- **Estado:** aceptada
- **Fecha:** 2026-12-15
- **Afecta:** hito 2 (Procesos). Complementa [ADR 0003](0003-modelo-proceso-plaza.md).

## Contexto

El hito 2 pide que, al **definir un proceso**, la IA **proponga las etapas** desde una descripción
en lenguaje natural (pantalla "Definir proceso"). El documento maestro llama a esto el
**"constructor de flujos"** ([contexto.md §7](../contexto.md)).

Sin embargo, el servicio `talentia-ai` **no expone** hoy un endpoint para esto: su contrato
([contexto.md §8.2](../contexto.md)) es sobre CVs — `/extract`, `/score`, `/duplicates/check`,
`/analyze`. Proponer etapas de un proceso es un dominio distinto (no hay CV de por medio).
Bloquear el hito 2 hasta que `talentia-ai` agregue ese endpoint acoplaría el avance del backend
a otro repo, para una tarea que no necesita un modelo potente.

## Decisión

Se introduce un **puerto** `StageProposer` (`modules/processes/stage-proposer.ts`) y, como
implementación del MVP, un **`HeuristicStageProposer`** local y **determinista**: arranca siempre
con *Recepción de CVs* + *Filtro con IA* (el núcleo del producto) y agrega etapas según palabras
clave de la descripción (prueba técnica, entrevista, referencias, oferta…), en orden de embudo.

- El `ProcessesService` depende del **puerto**, no de la implementación (inyección por token
  `STAGE_PROPOSER`). Sustituir la heurística por una llamada HTTP a `talentia-ai` —cuando publique
  el endpoint— es cambiar el `useClass` del módulo, **sin tocar la lógica de dominio**. Es el mismo
  patrón de "modelo detrás de una interfaz" de [contexto.md §8.3](../contexto.md).
- La propuesta **no persiste nada**: `POST /processes/propose-stages` devuelve etapas que el
  Admin RH edita y recién entonces guarda con `create`/`update`. Respeta el principio rector
  "la IA propone, el humano decide".

## Consecuencias

- **A favor:** el hito 2 cierra end-to-end sin depender de `talentia-ai`; cero costo de tokens al
  editar; determinista → fácil de testear; el reemplazo futuro es un one-liner en el módulo.
- **En contra (lo asumimos):** la heurística es simple (palabras clave, no entiende semántica).
  Es suficiente para el MVP porque **el humano edita** la propuesta; la calidad "real" llega
  cuando se conecte el modelo.
- **Seguimiento:** cuando `talentia-ai` exponga el constructor de flujos, agregar un
  `AiStageProposer` que implemente el mismo puerto y cambiar el proveedor en `ProcessesModule`.
