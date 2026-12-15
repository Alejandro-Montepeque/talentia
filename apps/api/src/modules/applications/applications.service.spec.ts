import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { ApplicationsRepository } from './applications.repository';
import { VacanciesService } from '../vacancies/vacancies.service';
import { CvStorage, UploadedCv } from '../../shared/storage/cv-storage';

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
  let repo: jest.Mocked<Pick<ApplicationsRepository, 'create' | 'findByVacancy' | 'updateStatus'>>;
  let vacancies: jest.Mocked<Pick<VacanciesService, 'resolveOpenBySlug' | 'get'>>;
  let storage: jest.Mocked<CvStorage>;

  beforeEach(() => {
    repo = { create: jest.fn(), findByVacancy: jest.fn(), updateStatus: jest.fn() };
    vacancies = { resolveOpenBySlug: jest.fn(), get: jest.fn() };
    storage = { save: jest.fn() };
    service = new ApplicationsService(
      repo as unknown as ApplicationsRepository,
      vacancies as unknown as VacanciesService,
      storage,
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
  });

  it('listForVacancy verifica que la plaza sea del tenant (si no, 404)', async () => {
    vacancies.get.mockRejectedValue(new NotFoundException());
    await expect(service.listForVacancy('tenant-A', 'v-de-B')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repo.findByVacancy).not.toHaveBeenCalled();
  });

  it('decide lanza NotFound si no se actualizó nada (postulación de otra empresa)', async () => {
    repo.updateStatus.mockResolvedValue({ count: 0 } as never);
    await expect(service.decide('tenant-A', 'app-de-B', 'APPROVED' as never)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
