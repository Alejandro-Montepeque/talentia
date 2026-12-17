import { Module } from '@nestjs/common';
import { ApplicationsModule } from '../applications/applications.module';
import { VacanciesModule } from '../vacancies/vacancies.module';
import { DuplicatesController } from './duplicates.controller';
import { DuplicatesListener } from './duplicates.listener';
import { DuplicatesRepository } from './duplicates.repository';
import { DuplicatesService } from './duplicates.service';

/**
 * Duplicados Capa 1 (reglas) + comparador (hito 6). Habla con postulaciones y plazas por sus
 * services (regla #3). Se dispara por evento (igual que el scoring) y expone el comparador por HTTP.
 */
@Module({
  imports: [ApplicationsModule, VacanciesModule],
  controllers: [DuplicatesController],
  providers: [DuplicatesService, DuplicatesRepository, DuplicatesListener],
  exports: [DuplicatesService],
})
export class DuplicatesModule {}
