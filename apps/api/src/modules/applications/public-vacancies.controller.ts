import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createApplicationSchema, type CreateApplicationRequest } from '@talentia/shared';
import { Public } from '../../shared/auth-guards/public.decorator';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe';
import { UploadedCv } from '../../shared/storage/cv-storage';
import { VacanciesService } from '../vacancies/vacancies.service';
import { ApplicationsService } from './applications.service';

/**
 * Superficie PÚBLICA (sin cuenta): lo que toca el candidato por el link de la plaza.
 * Todo aquí es `@Public()` — omite el guard de JWT. El tenant se deriva del slug, no del token.
 */
@Public()
@Controller('public/vacancies')
export class PublicVacanciesController {
  constructor(
    private readonly vacancies: VacanciesService,
    private readonly applications: ApplicationsService,
  ) {}

  /** Lo que ve el candidato de la plaza (solo si está OPEN). */
  @Get(':slug')
  getOne(@Param('slug') slug: string) {
    return this.vacancies.getPublic(slug);
  }

  /** Recibe la postulación con el CV en PDF (multipart, campo `cv`). */
  @Post(':slug/applications')
  @HttpCode(201)
  @UseInterceptors(FileInterceptor('cv'))
  apply(
    @Param('slug') slug: string,
    @Body(new ZodValidationPipe(createApplicationSchema)) dto: CreateApplicationRequest,
    @UploadedFile() file: UploadedCv | undefined,
  ) {
    return this.applications.apply(slug, dto, file);
  }
}
