import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ApplicationsService } from './applications.service';
import { ApplicationsRepository } from './applications.repository';
import { VacanciesService } from '../vacancies/vacancies.service';
import { CvStorage, UploadedCv } from '../../shared/storage/cv-storage';
import { APPLICATION_RECEIVED } from './application-events';

const pdf = (over: Partial<UploadedCv> = {}): UploadedCv => ({
  originalname: 'cv.pdf',
  mimetype: 'application/pdf',
  size: 1024,
  buffer: Buffer.from('x'),
  ...over,
});

const dto = { fullName: 'María Alas', email: 'maria@correo.com', phone: null, salaryExpectation: null };

describe('ApplicationsService', () => {
  let service: ApplicationsService;
  let repo: jest.Mocked<
    Pick<
      ApplicationsRepository,
      'create' | 'findById' | 'findByVacancy' | 'updateStatus' | 'findRankingByVacancy'
    >
  >;
  let vacancies: jest.Mocked<Pick<VacanciesService, 'resolveOpenBySlug' | 'get'>>;
  let storage: jest.Mocked<CvStorage>;
  let events: jest.Mocked<Pick<EventEmitter2, 'emit'>>;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByVacancy: jest.fn(),
      updateStatus: jest.fn(),
      findRankingByVacancy: jest.fn(),
    };
    vacancies = { resolveOpenBySlug: jest.fn(), get: jest.fn() };
    storage = { save: jest.fn(), read: jest.fn() };
    events = { emit: jest.fn() };
    service = new ApplicationsService(
      repo as unknown as ApplicationsRepository,
      vacancies as unknown as VacanciesService,
      storage,
      events as unknown as EventEmitter2,
    );
  });

  it('rechaza una postulación sin CV', async () => {
    await expect(service.apply('slug', dto as never, undefined)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('rechaza un CV que no es PDF', async () => {
    await expect(
      service.apply('slug', dto as never, pdf({ mimetype: 'image/png' })),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rechaza un CV que supera 10 MB', async () => {
    await expect(
      service.apply('slug', dto as never, pdf({ size: 11 * 1024 * 1024 })),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('guarda el CV y crea la postulación con el tenant heredado de la plaza', async () => {
    vacancies.resolveOpenBySlug.mockResolvedValue({ id: 'v1', companyId: 'tenant-A' });
    storage.save.mockResolvedValue({ path: 'tenant-A/abc.pdf', fileName: 'cv.pdf' });
    repo.create.mockResolvedValue({ id: 'app1', status: 'NEW' } as never);

    const res = await service.apply('slug', dto as never, pdf());

    expect(storage.save).toHaveBeenCalledWith('tenant-A', expect.objectContaining({ mimetype: 'application/pdf' }));
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ companyId: 'tenant-A', vacancyId: 'v1', cvStoragePath: 'tenant-A/abc.pdf' }),
    );
    expect(res).toEqual({ id: 'app1', status: 'NEW' });
    // Dispara el análisis de IA por evento (desacoplado), sin bloquear el acuse.
    expect(events.emit).toHaveBeenCalledWith(APPLICATION_RECEIVED, { applicationId: 'app1' });
  });

  it('listForVacancy verifica que la plaza sea del tenant (si no, 404)', async () => {
    vacancies.get.mockRejectedValue(new NotFoundException());
    await expect(service.listForVacancy('tenant-A', 'v-de-B')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repo.findByVacancy).not.toHaveBeenCalled();
  });

  it('getRanking ordena por score (sin puntuar al final) y mapea peso y duplicados', async () => {
    vacancies.get.mockResolvedValue({
      id: 'v1',
      title: 'Backend Sr.',
      criteria: [
        { id: 'c1', kind: 'REQUIRED', label: 'PHP', weight: 30, position: 0 },
        { id: 'c2', kind: 'DESIRED', label: 'Docker', weight: 10, position: 1 },
      ],
    } as never);
    repo.findRankingByVacancy.mockResolvedValue([
      {
        id: 'a-mid', fullName: 'Media', email: 'm@x.com', phone: null, salaryExpectation: null,
        cvFileName: 'm.pdf', status: 'NEW', createdAt: new Date('2026-01-01'),
        score: { value: 60, modelUsed: 'hydrogen', justification: 'ok', breakdown: [
          { criterion: 'PHP', kind: 'REQUIRED', met: 'CUMPLE', evidence: 'si', position: 0 },
        ] },
        _count: { duplicateFlags: 2 },
      },
      {
        id: 'a-sin', fullName: 'SinScore', email: 's@x.com', phone: null, salaryExpectation: null,
        cvFileName: 's.pdf', status: 'NEW', createdAt: new Date('2026-01-02'),
        score: null, _count: { duplicateFlags: 0 },
      },
      {
        id: 'a-top', fullName: 'Top', email: 't@x.com', phone: null, salaryExpectation: null,
        cvFileName: 't.pdf', status: 'NEW', createdAt: new Date('2026-01-03'),
        score: { value: 90, modelUsed: 'hydrogen', justification: 'muy bueno', breakdown: [] },
        _count: { duplicateFlags: 0 },
      },
    ] as never);

    const res = await service.getRanking('tenant-A', 'v1');

    expect(res.vacancyTitle).toBe('Backend Sr.');
    expect(res.candidates.map((c) => c.id)).toEqual(['a-top', 'a-mid', 'a-sin']); // 90, 60, null
    const media = res.candidates.find((c) => c.id === 'a-mid')!;
    expect(media.duplicateCount).toBe(2);
    expect(media.breakdown[0]).toMatchObject({ criterion: 'PHP', weight: 30, met: 'CUMPLE' });
    expect(res.candidates.find((c) => c.id === 'a-sin')!.score).toBeNull();
  });

  it('requeueForScoring re-emite el evento de análisis para una postulación del tenant', async () => {
    vacancies.get.mockResolvedValue({ id: 'v1' } as never);
    repo.findById.mockResolvedValue({ id: 'app1', companyId: 'tenant-A', vacancyId: 'v1' } as never);

    await service.requeueForScoring('tenant-A', 'v1', 'app1');

    expect(events.emit).toHaveBeenCalledWith(APPLICATION_RECEIVED, { applicationId: 'app1' });
  });

  it('requeueForScoring lanza NotFound si la postulación es de otro tenant', async () => {
    vacancies.get.mockResolvedValue({ id: 'v1' } as never);
    repo.findById.mockResolvedValue({ id: 'app1', companyId: 'tenant-B', vacancyId: 'v1' } as never);

    await expect(service.requeueForScoring('tenant-A', 'v1', 'app1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(events.emit).not.toHaveBeenCalled();
  });

  it('decide lanza NotFound si no se actualizó nada (postulación de otra empresa)', async () => {
    repo.updateStatus.mockResolvedValue({ count: 0 } as never);
    await expect(service.decide('tenant-A', 'app-de-B', 'APPROVED' as never)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
