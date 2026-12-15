/**
 * Eventos de dominio del módulo de postulaciones. Desacoplan el disparo del scoring: `applications`
 * emite, `scoring` escucha. Así no hay dependencia circular y, cuando llegue la cola (Pub/Sub),
 * este emit se reemplaza por un publish sin tocar a quien escucha.
 */

/** Se recibió una postulación nueva por el link público. */
export const APPLICATION_RECEIVED = 'application.received';

export interface ApplicationReceivedEvent {
  applicationId: string;
}
