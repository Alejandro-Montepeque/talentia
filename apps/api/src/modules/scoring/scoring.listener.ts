import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  APPLICATION_RECEIVED,
  ApplicationReceivedEvent,
} from '../applications/application-events';
import { ScoringService } from './scoring.service';

/**
 * Escucha el evento de postulación recibida y dispara el análisis de IA. Desacopla el scoring del
 * flujo público: un fallo de la IA se registra pero NO tumba la postulación (la IA no bloquea).
 * Cuando llegue la cola (Pub/Sub), este listener se reemplaza por un consumidor sin tocar nada más.
 */
@Injectable()
export class ScoringListener {
  private readonly logger = new Logger(ScoringListener.name);

  constructor(private readonly scoring: ScoringService) {}

  @OnEvent(APPLICATION_RECEIVED, { async: true })
  async onApplicationReceived(event: ApplicationReceivedEvent): Promise<void> {
    try {
      await this.scoring.scoreApplication(event.applicationId);
    } catch (err) {
      this.logger.error(
        `Falló el análisis de IA para la postulación ${event.applicationId}: ${(err as Error).message}`,
      );
    }
  }
}
