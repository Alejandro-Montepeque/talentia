import { AiClient, AnalyzeResponse } from '@talentia/ai-client';
import { ApplicationForScoring, ApplicationsService } from '../applications/applications.service';
import { VacanciesService } from '../vacancies/vacancies.service';
import { CvStorage } from '../../shared/storage/cv-storage';
import { ScoringRepository } from './scoring.repository';
import { ScoringService } from './scoring.service';

// Evita parsear un PDF real: el texto del CV se simula.
jest.mock('./pdf-text', () => ({
  extractPdfText: jest.fn().mockResolvedValue('Backend con 4 anios en PHP. Docker en produccion.'),
}));

const application: ApplicationForScoring = {
  id: 'app-1',
  companyId: 'tenant-A',
  vacancyId: 'vac-1',
  cvStoragePath: 'tenant-A/abc.pdf',
  candidate: { fullName: 'Ana', email: 'ana@mail.com', phone: '70000001', salaryExpectation: 1800 },
};

const vacancy = {
  criteria: [
    { id: 'c1', kind: 'REQUIRED', label: 'PHP', weight: 2, position: 0 },
    { id: 'c2', kind: 'DESIRED', label: 'Docker', weight: 1, position: 1 },
  ],
} as unknown as Awaited<ReturnType<VacanciesService['get']>>;

const analysis: AnalyzeResponse = {
  application_id: 'app-1',
  score: 82,
  model_used: 'hydrogen',
  justification: 'Cumple PHP; Docker presente.',
  breakdown: [
    { criterion: 'PHP', kind: 'required', met: 'cumple', evidence: '4 años' },
    { criterion: 'Docker', kind: 'desired', met: 'cumple', evidence: 'en producción' },
  ],
  duplicate_flags: [],
  extracted: { skills: [], employers: [], education: [], raw_text: '' },
};

describe('ScoringService', () => {
  let service: ScoringService;
  let applications: jest.Mocked<Pick<ApplicationsService, 'getForScoring'>>;
  let vacancies: jest.Mocked<Pick<VacanciesService, 'get'>>;
  let storage: jest.Mocked<CvStorage>;
  let ai: jest.Mocked<AiClient>;
  let repo: jest.Mocked<Pick<ScoringRepository, 'saveAnalysis'>>;

  beforeEach(() => {
    applications = { getForScoring: jest.fn().mockResolvedValue(application) };
    vacancies = { get: jest.fn().mockResolvedValue(vacancy) };
    storage = { save: jest.fn(), read: jest.fn().mockResolvedValue(Buffer.from('pdf')) };
    ai = {
      health: jest.fn(),
      analyze: jest.fn().mockResolvedValue(analysis),
      extract: jest.fn(),
      score: jest.fn(),
      checkDuplicates: jest.fn(),
    };
    repo = { saveAnalysis: jest.fn() };
    const config = { get: jest.fn().mockReturnValue('hydrogen') };
    service = new ScoringService(
      applications as unknown as ApplicationsService,
      vacancies as unknown as VacanciesService,
      storage,
      ai,
      repo as unknown as ScoringRepository,
      config as never,
    );
  });

  it('manda a la IA la rúbrica de la plaza (kind en minúscula) y los datos del candidato', async () => {
    await service.scoreApplication('app-1');

    expect(ai.analyze).toHaveBeenCalledWith(
      expect.objectContaining({
        tenant_id: 'tenant-A',
        application_id: 'app-1',
        model: 'hydrogen',
        cv_text: expect.stringContaining('PHP'),
        rubric: {
          criteria: [
            { name: 'PHP', kind: 'required', weight: 2 },
            { name: 'Docker', kind: 'desired', weight: 1 },
          ],
        },
        candidate: expect.objectContaining({ name: 'Ana', salary_expectation: 'USD 1800' }),
      }),
    );
  });

  it('persiste el resultado de la IA bajo el tenant de la postulación', async () => {
    await service.scoreApplication('app-1');
    expect(repo.saveAnalysis).toHaveBeenCalledWith('tenant-A', 'app-1', analysis);
  });

  it('no persiste si la IA falla (el error sube para que el listener lo registre)', async () => {
    ai.analyze.mockRejectedValue(new Error('IA caída'));
    await expect(service.scoreApplication('app-1')).rejects.toThrow('IA caída');
    expect(repo.saveAnalysis).not.toHaveBeenCalled();
  });
});
