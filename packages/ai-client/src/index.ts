/**
 * Cliente tipado del servicio de IA `talentia-ai`.
 *
 * El contrato (tipos) se genera del `openapi.json` que publica `talentia-ai` — ver
 * `openapi.json` en este paquete y el script `gen` (regla #7: integración por OpenAPI).
 */
export * from './client';
export type { components, paths, operations } from './schema';
