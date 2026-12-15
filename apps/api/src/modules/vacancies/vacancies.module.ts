import { Module } from '@nestjs/common';
import { VacanciesController } from './vacancies.controller';
import { VacanciesService } from './vacancies.service';
import { VacanciesRepository } from './vacancies.repository';

@Module({
  controllers: [VacanciesController],
  providers: [VacanciesService, VacanciesRepository],
  // Otros módulos (p. ej. applications) hablan con las plazas por este service, no por sus tablas.
  exports: [VacanciesService],
})
export class VacanciesModule {}
