import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiClient, createAiClient } from '@talentia/ai-client';

/** Token de inyección del cliente de IA (regla #7: se habla con talentia-ai por el contrato OpenAPI). */
export const AI_CLIENT = Symbol('AI_CLIENT');

/** Crea el cliente de IA apuntando a `TALENTIA_AI_URL`. Un solo cliente para toda la app. */
export const aiClientProvider: Provider = {
  provide: AI_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService): AiClient =>
    createAiClient({
      baseUrl: config.get<string>('TALENTIA_AI_URL') ?? 'http://127.0.0.1:8000',
      // /analyze encadena extract → embed → dedup → score; con latencia real (Gemini) o el stub
      // puede pasar de 30s. 120s da margen sin colgar indefinidamente.
      timeoutMs: 120_000,
    }),
};
