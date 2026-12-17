import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DuplicatesService } from './duplicates.service';
import { DuplicatesRepository } from './duplicates.repository';
import { ApplicationsService } from '../applications/applications.service';
import { VacanciesService } from '../vacancies/vacancies.service';

describe('DuplicatesService', () => {
  let service: DuplicatesService;
  let repo: jest.Mocked<
    Pick<DuplicatesRepository, 'replaceRuleFlags' | 'findByApplicationIds' | 'findFlag' | 'resolveFlag'>
  >;
  let applications: jest.Mocked<
    Pick<
      ApplicationsService,
      'getIdentity' | 'listIdentitiesForVacancy' | 'getBriefsByIds' | 'getComparisonByIds' | 'decide'
    >
  >;
  let vacancies: jest.Mocked<Pick<VacanciesService, 'get'>>;

  beforeEach(() => {
    repo = {
      replaceRuleFlags: jest.fn(),
      findByApplicationIds: jest.fn(),
      findFlag: jest.fn(),
      resolveFlag: jest.fn(),
    };
    applications = {
      getIdentity: jest.fn(),
      listIdentitiesForVacancy: jest.fn(),
      getBriefsByIds: jest.fn(),
      getComparisonByIds: jest.fn(),
      decide: jest.fn(),
    };
    vacancies = { get: jest.fn() };
    service = new DuplicatesService(
      repo as unknown as DuplicatesRepository,
      applications as unknown as ApplicationsService,
      vacancies as unknown as VacanciesService,
    );
  });

  describe('detectForApplication', () => {
    it('compara contra las demás de la plaza y guarda las marcas por reglas', async () => {
      applications.getIdentity.mockResolvedValue({
        id: 'a', companyId: 'T', vacancyId: 'v1', fullName: 'Ana', email: 'ana@x.com', phone: '77770000',
      });
      applications.listIdentitiesForVacancy.mockResolvedValue([
        { id: 'a', companyId: 'T', vacancyId: 'v1', fullName: 'Ana', email: 'ana@x.com', phone: '77770000' },
        { id: 'b', companyId: 'T', vacancyId: 'v1', fullName: 'Otra', email: 'ana@x.com', phone: null },
      ]);

      await service.detectForApplication('a');

      expect(repo.replaceRuleFlags).toHaveBeenCalledWith(
        'T',
        'a',
        expect.arrayContaining([expect.objectContaining({ matchedApplicationId: 'b', confidence: 1 })]),
      );
    });

    it('no hace nada si la postulación no existe', async () => {
      applications.getIdentity.mockResolvedValue(null);
      await service.detectForApplication('x');
      expect(repo.replaceRuleFlags).not.toHaveBeenCalled();
    });
  });

  describe('listForVacancy', () => {
    it('arma pares (pendientes primero, mayor confianza arriba) y descarta los sin contraparte', async () => {
      vacancies.get.mockResolvedValue({ id: 'v1', title: 'Backend' } as never);
      applications.listIdentitiesForVacancy.mockResolvedValue([
        { id: 'a', companyId: 'T', vacancyId: 'v1', fullName: 'Ana', email: 'a@x.com', phone: null },
        { id: 'b', companyId: 'T', vacancyId: 'v1', fullName: 'Ana', email: 'b@x.com', phone: null },
      ]);
      repo.findByApplicationIds.mockResolvedValue([
        { id: 'f-resuelto', applicationId: 'a', matchedApplicationId: 'b', confidence: 1, evidence: 'Mismo correo', layer: 'RULES', resolution: 'DISMISSED', resolvedAt: new Date(), createdAt: new Date() },
        { id: 'f-pend', applicationId: 'b', matchedApplicationId: 'a', confidence: 0.6, evidence: 'Mismo nombre', layer: 'RULES', resolution: null, resolvedAt: null, createdAt: new Date() },
        { id: 'f-huerfano', applicationId: 'a', matchedApplicationId: 'zzz', confidence: 0.9, evidence: 'x', layer: 'RULES', resolution: null, resolvedAt: null, createdAt: new Date() },
      ] as never);
      applications.getBriefsByIds.mockResolvedValue([
        { id: 'a', fullName: 'Ana', email: 'a@x.com', phone: null, cvFileName: 'a.pdf', status: 'NEW', score: 70 },
        { id: 'b', fullName: 'Ana', email: 'b@x.com', phone: null, cvFileName: 'b.pdf', status: 'NEW', score: 65 },
      ]);

      const res = await service.listForVacancy('T', 'v1');

      expect(res.pairs.map((p) => p.flagId)).toEqual(['f-pend', 'f-resuelto']); // huérfano fuera; pendiente primero
      expect(res.pairs[0].application.id).toBe('b');
      expect(res.pairs[0].matched.id).toBe('a');
    });

    it('propaga 404 si la plaza no es del tenant', async () => {
      vacancies.get.mockRejectedValue(new NotFoundException());
      await expect(service.listForVacancy('T', 'ajena')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('resolve', () => {
    const flag = {
      id: 'f1', companyId: 'T', applicationId: 'a', matchedApplicationId: 'b',
      confidence: 1, evidence: 'Mismo correo', layer: 'RULES', resolution: null, resolvedAt: null, createdAt: new Date(),
    };

    beforeEach(() => {
      vacancies.get.mockResolvedValue({ id: 'v1' } as never);
      repo.findFlag.mockResolvedValue(flag as never);
      applications.getIdentity.mockResolvedValue({ id: 'a', companyId: 'T', vacancyId: 'v1', fullName: 'Ana', email: 'a@x.com', phone: null });
      repo.resolveFlag.mockResolvedValue({ count: 1 } as never);
    });

    it('marca DISMISSED sin descartar a nadie', async () => {
      await service.resolve('T', 'v1', 'f1', { resolution: 'DISMISSED' });
      expect(repo.resolveFlag).toHaveBeenCalledWith('T', 'f1', 'DISMISSED');
      expect(applications.decide).not.toHaveBeenCalled();
    });

    it('CONFIRMED con rejectApplicationId descarta esa postulación (decisión humana)', async () => {
      await service.resolve('T', 'v1', 'f1', { resolution: 'CONFIRMED', rejectApplicationId: 'b' });
      expect(applications.decide).toHaveBeenCalledWith('T', 'b', 'REJECTED');
      expect(repo.resolveFlag).toHaveBeenCalledWith('T', 'f1', 'CONFIRMED');
    });

    it('no deja descartar al resolver como DISMISSED', async () => {
      await expect(
        service.resolve('T', 'v1', 'f1', { resolution: 'DISMISSED', rejectApplicationId: 'b' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(applications.decide).not.toHaveBeenCalled();
    });

    it('rechaza descartar una postulación ajena al par', async () => {
      await expect(
        service.resolve('T', 'v1', 'f1', { resolution: 'CONFIRMED', rejectApplicationId: 'otra' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('404 si la marca no es del tenant', async () => {
      repo.findFlag.mockResolvedValue(null);
      await expect(service.resolve('T', 'v1', 'nope', { resolution: 'CONFIRMED' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('404 si la marca pertenece a otra plaza', async () => {
      applications.getIdentity.mockResolvedValue({ id: 'a', companyId: 'T', vacancyId: 'otra', fullName: 'Ana', email: 'a@x.com', phone: null });
      await expect(service.resolve('T', 'v1', 'f1', { resolution: 'CONFIRMED' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('compare', () => {
    it('devuelve left/right por id', async () => {
      applications.getComparisonByIds.mockResolvedValue([
        { id: 'a', fullName: 'Ana' } as never,
        { id: 'b', fullName: 'Beto' } as never,
      ]);
      const res = await service.compare('T', 'v1', 'a', 'b');
      expect(res.left.id).toBe('a');
      expect(res.right.id).toBe('b');
    });

    it('rechaza comparar una postulación consigo misma', async () => {
      await expect(service.compare('T', 'v1', 'a', 'a')).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});
