import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiClient } from '@talentia/ai-client';
import { CV_STORAGE, CvStorage } from '../../shared/storage/cv-storage';
import { ApplicationsService } from '../applications/applications.service';
import { VacanciesService } from '../vacancies/vacancies.service';
import { AI_CLIENT } from './ai-client.provider';
import { extractPdfText } from './pdf-text';
import { ScoringRepository } from './scoring.repository';

/**
 * Orquesta el análisis de una postulación: lee la postulación y su rúbrica (por los services de
 * cada módulo, regla #3), saca el texto del PDF, llama a talentia-ai y persiste el resultado.
 * La IA ordena y explica; la persona decide: esto solo deja el score como recomendación.
 */
@Injectable()
export class ScoringService {
  constructor(
    private readonly applications: ApplicationsService,
    private readonly vacancies: VacanciesService,
    @Inject(CV_STORAGE) private readonly storage: CvStorage,
    @Inject(AI_CLIENT) private readonly ai: AiClient,
    private readonly repo: ScoringRepository,
    private readonly config: ConfigService,
  ) {}

  /** Analiza una postulación y guarda score + desglose + duplicados. Idempotente (re-analizable). */
  async scoreApplication(applicationId: string): Promise<void> {
    const app = await this.applications.getForScoring(applicationId);
    const vacancy = await this.vacancies.get(app.companyId, app.vacancyId);

    const pdf = await this.storage.read(app.cvStoragePath);
    const cvText = await extractPdfText(pdf);

    const analysis = await this.ai.analyze({
      tenant_id: app.companyId,
      application_id: app.id,
      model: this.config.get<string>('AI_SCORING_MODEL') ?? 'hydrogen',
      rubric: {
        criteria: vacancy.criteria.map((c) => ({
          name: c.label,
          kind: c.kind === 'DESIRED' ? 'desired' : 'required',
          weight: c.weight,
        })),
      },
      cv_text: cvText,
      candidate: {
        name: app.candidate.fullName,
        email: app.candidate.email,
        phone: app.candidate.phone,
        salary_expectation:
          app.candidate.salaryExpectation == null
            ? null
            : `USD ${app.candidate.salaryExpectation}`,
      },
    });

    await this.repo.saveAnalysis(app.companyId, app.id, analysis);
  }
}
