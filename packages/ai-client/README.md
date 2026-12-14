# @talentia/ai-client

Cliente TypeScript **tipado** del servicio de IA [`talentia-ai`](../../docs/contexto.md).

> **Estado:** placeholder. Se generará a partir del `openapi.json` de `talentia-ai`
> (hito 3 del MVP). No editar los tipos a mano — se regeneran.

## Cómo se generará (hito 3)

1. `talentia-ai` publica su `openapi.json`.
2. Un generador (p. ej. `openapi-typescript` / `orval`) produce `src/` desde ese contrato.
3. El backend (`apps/api`, módulo `scoring`) consume este cliente por HTTP.

La integración backend↔IA es por **OpenAPI**, nunca por acoplamiento directo (regla #7).
