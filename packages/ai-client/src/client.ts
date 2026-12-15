import type { components } from './schema';

/**
 * Cliente tipado del servicio de IA `talentia-ai`.
 *
 * Los tipos salen del `openapi.json` que publica `talentia-ai` (regla #7: la integración es
 * por el contrato OpenAPI, no por acoplamiento directo). Regenerar con `pnpm gen` cuando el
 * contrato cambie. Este archivo solo envuelve esos tipos en llamadas `fetch`; no inventa tipos.
 */

type Schemas = components['schemas'];

// Alias convenientes para que el backend no tenga que escribir `components['schemas'][...]`.
export type Rubric = Schemas['Rubric'];
export type RubricCriterion = Schemas['RubricCriterion'];
export type Candidate = Schemas['Candidate'];
export type ExtractedCV = Schemas['ExtractedCV'];
export type CriterionResult = Schemas['CriterionResult'];
export type DuplicateFlag = Schemas['DuplicateFlag'];

export type AnalyzeRequest = Schemas['AnalyzeRequest'];
export type AnalyzeResponse = Schemas['AnalyzeResponse'];
export type ExtractRequest = Schemas['ExtractRequest'];
export type ExtractResponse = Schemas['ExtractResponse'];
export type ScoreRequest = Schemas['ScoreRequest'];
export type ScoreResponse = Schemas['ScoreResponse'];
export type DuplicatesCheckRequest = Schemas['DuplicatesCheckRequest'];
export type DuplicatesCheckResponse = Schemas['DuplicatesCheckResponse'];

/** Error de una llamada a talentia-ai (fallo de red o respuesta no-2xx). */
export class AiClientError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = 'AiClientError';
  }
}

export interface AiClientOptions {
  /** URL base del servicio de IA, p. ej. `http://127.0.0.1:8000` (sin slash final). */
  baseUrl: string;
  /** Timeout por request en ms (default 30s). */
  timeoutMs?: number;
  /** Inyectable para tests; por defecto el `fetch` global (Node 18+). */
  fetch?: typeof fetch;
}

export interface AiClient {
  health(): Promise<{ status: string } & Record<string, unknown>>;
  /** Principal: extract → embed → dedup → score en una sola llamada. */
  analyze(req: AnalyzeRequest): Promise<AnalyzeResponse>;
  extract(req: ExtractRequest): Promise<ExtractResponse>;
  score(req: ScoreRequest): Promise<ScoreResponse>;
  checkDuplicates(req: DuplicatesCheckRequest): Promise<DuplicatesCheckResponse>;
}

/** Crea un cliente tipado del servicio de IA. No guarda estado entre llamadas. */
export function createAiClient(options: AiClientOptions): AiClient {
  const baseUrl = options.baseUrl.replace(/\/+$/, '');
  const timeoutMs = options.timeoutMs ?? 30_000;
  const doFetch = options.fetch ?? fetch;

  async function call<T>(path: string, body?: unknown, method = 'POST'): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res: Response;
    try {
      res = await doFetch(`${baseUrl}${path}`, {
        method,
        headers: body === undefined ? undefined : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        throw new AiClientError(
          `El servicio de IA no respondió en ${timeoutMs}ms (timeout) en ${baseUrl}${path}`,
        );
      }
      throw new AiClientError(
        `No se pudo contactar al servicio de IA en ${baseUrl}${path}: ${(err as Error).message}`,
      );
    } finally {
      clearTimeout(timer);
    }

    const text = await res.text();
    const parsed = text ? safeJson(text) : undefined;
    if (!res.ok) {
      throw new AiClientError(
        `talentia-ai respondió ${res.status} en ${path}`,
        res.status,
        parsed ?? text,
      );
    }
    return parsed as T;
  }

  return {
    health: () => call('/health', undefined, 'GET'),
    analyze: (req) => call<AnalyzeResponse>('/analyze', req),
    extract: (req) => call<ExtractResponse>('/extract', req),
    score: (req) => call<ScoreResponse>('/score', req),
    checkDuplicates: (req) => call<DuplicatesCheckResponse>('/duplicates/check', req),
  };
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
