import { z } from 'zod';

/** Esquema de variables de entorno. Si falta/está mal algo, la API no arranca. */
export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET debe tener al menos 16 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  API_PORT: z.coerce.number().default(3001),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  /** Carpeta donde el storage local guarda los CVs en desarrollo (ver ADR 0006). */
  CV_STORAGE_DIR: z.string().default('./storage/cv'),
  /** URL del servicio de IA `talentia-ai` (contrato por OpenAPI, regla #7). */
  TALENTIA_AI_URL: z.string().url().default('http://127.0.0.1:8000'),
  /** Modelo que se le pide a la IA para puntuar en el MVP (model routing lo decide el backend). */
  AI_SCORING_MODEL: z.string().default('hydrogen'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error(`Configuración de entorno inválida:\n${parsed.error.message}`);
  }
  return parsed.data;
}
