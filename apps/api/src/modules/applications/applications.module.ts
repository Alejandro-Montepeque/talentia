import { Module } from '@nestjs/common';
import { StorageModule } from '../../shared/storage/storage.module';
import { VacanciesModule } from '../vacancies/vacancies.module';
import { ApplicationsController } from './applications.controller';
import { PublicVacanciesController } from './public-vacancies.controller';
import { ApplicationsService } from './applications.service';
import { ApplicationsRepository } from './applications.repository';

@Module({
  // Habla con las plazas por su service (VacanciesModule), nunca leyendo sus tablas (regla #3).
  imports: [VacanciesModule, StorageModule],
  controllers: [ApplicationsController, PublicVacanciesController],
  providers: [ApplicationsService, ApplicationsRepository],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
