import { ProcessStageInput } from '@talentia/shared';

/**
 * Puerto del "constructor de flujos" (ADR 0004): dada una descripción en lenguaje natural,
 * devuelve una propuesta de etapas. La implementación por defecto es una heurística local
 * (HeuristicStageProposer); se puede sustituir por una llamada a `talentia-ai` sin tocar el
 * ProcessesService. La salida es SIEMPRE una propuesta: el humano la edita y aprueba.
 */
export interface StageProposer {
  propose(description: string): ProcessStageInput[] | Promise<ProcessStageInput[]>;
}

/** Token de inyección (NestJS no puede inyectar por interface). */
export const STAGE_PROPOSER = Symbol('STAGE_PROPOSER');
