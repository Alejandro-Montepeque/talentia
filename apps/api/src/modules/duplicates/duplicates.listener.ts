import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  APPLICATION_RECEIVED,
  ApplicationReceivedEvent,
} from '../applications/application-events';
import { DuplicatesService } from './duplicates.service';

/**
 * Escucha la postulación recibida y corre la detección de duplicados por reglas (Capa 1). Desacoplado
 * del flujo público e independiente del scoring: un fallo se registra pero NO tumba la postulación
 * (la detección recomienda, no bloquea). Cuando llegue la cola (Pub/Sub), se reemplaza por un
 * consumidor sin tocar a quien emite.
 */
@Injectable()
export class DuplicatesListener {
  private readonly logger = new Logger(DuplicatesListener.name);

  constructor(private readonly duplicates: DuplicatesService) {}

  @OnEvent(APPLICATION_RECEIVED, { async: true })
  async onApplicationReceived(event: ApplicationReceivedEvent): Promise<void> {
    try {
      await this.duplicates.detectForApplication(event.applicationId);
    } catch (err) {
      this.logger.error(
        `Falló la detección de duplicados para la postulación ${event.applicationId}: ${(err as Error).message}`,
      );
    }
  }
}
