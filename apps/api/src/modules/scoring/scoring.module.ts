import { Module } from '@nestjs/common';
import { StorageModule } from '../../shared/storage/storage.module';
import { ApplicationsModule } from '../applications/applications.module';
import { VacanciesModule } from '../vacancies/vacancies.module';
import { aiClientProvider } from './ai-client.provider';
import { ScoringListener } from './scoring.listener';
import { ScoringRepository } from './scoring.repository';
import { ScoringService } from './scoring.service';

/**
 * Integración con talentia-ai (hito 4). Habla con postulaciones y plazas por sus services (regla #3)
 * y con la IA por el cliente tipado (regla #7). No expone controller: se dispara por evento.
 */
@Module({
  imports: [ApplicationsModule, VacanciesModule, StorageModule],
  providers: [ScoringService, ScoringRepository, ScoringListener, aiClientProvider],
  exports: [ScoringService],
})
export class ScoringModule {}
