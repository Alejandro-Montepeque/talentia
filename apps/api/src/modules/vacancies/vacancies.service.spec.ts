import { NotFoundException } from '@nestjs/common';
import { RubricKind, VacancyStatus } from '@talentia/shared';
import { VacanciesService } from './vacancies.service';
import { VacanciesRepository } from './vacancies.repository';

/** Fila de detalle mínima que el service mapea a la respuesta. */
function fakeDetail(overrides: Record<string, unknown> = {}) {
  return {
    id: 'v1',
    companyId: 'tenant-A',
    processId: 'proc-1',
    process: { name: 'Desarrollo' },
    title: 'Backend Sr.',
    location: null,
    employmentMode: null,
    salaryMin: null,
    salaryMax: null,
    openings: 1,
    description: 'Una plaza de backend con experiencia.',
    status: 'DRAFT',
    publicSlug: 'backend-sr-abc123',
    criteria: [],
    _count: { applications: 0 },
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  };
}

describe('VacanciesService', () => {
  let service: VacanciesService;
  let repo: jest.Mocked<
    Pick<
      VacanciesRepository,
      'findByTenant' | 'findOne' | 'findPublicBySlug' | 'create' | 'exists' | 'update' | 'delete'
    >
  >;

  beforeEach(() => {
    repo = {
      findByTenant: jest.fn(),
      findOne: jest.fn(),
      findPublicBySlug: jest.fn(),
      create: jest.fn(),
      exists: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    service = new VacanciesService(repo as unknown as VacanciesRepository);
  });

  it('lista SOLO plazas del tenant pedido', async () => {
    repo.findByTenant.mockResolvedValue([] as never);
    await service.list('tenant-A');
    expect(repo.findByTenant).toHaveBeenCalledWith('tenant-A');
  });

  it('get lanza NotFound si la plaza no es del tenant', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.get('tenant-A', 'v-de-B')).rejects.toBeInstanceOf(NotFoundException);
    expect(repo.findOne).toHaveBeenCalledWith('tenant-A', 'v-de-B');
  });

  it('create genera un slug y delega en el repo con el tenant correcto', async () => {
    repo.create.mockResolvedValue(fakeDetail() as never);
    const dto = {
      processId: 'proc-1',
      title: 'Backend Sr.',
      openings: 2,
      description: 'Buscamos backend con experiencia.',
      status: VacancyStatus.OPEN,
      criteria: [{ kind: RubricKind.REQUIRED, label: 'Node.js', weight: 50 }],
    };
    await service.create('tenant-A', dto as never);
    expect(repo.create).toHaveBeenCalledTimes(1);
    const [tenant, slug, data] = repo.create.mock.calls[0];
    expect(tenant).toBe('tenant-A');
    expect(slug).toMatch(/^backend-sr-[0-9a-f]{6}$/);
    expect(data.openings).toBe(2);
  });

  it('no deja actualizar una plaza de OTRA empresa (aislamiento por tenant)', async () => {
    repo.exists.mockResolvedValue(0);
    await expect(
      service.update('tenant-A', 'v-de-B', { title: 'x' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('remove lanza NotFound si no se borró nada (plaza de otra empresa)', async () => {
    repo.delete.mockResolvedValue({ count: 0 } as never);
    await expect(service.remove('tenant-A', 'v-de-B')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('getPublic devuelve la vista del candidato de una plaza OPEN', async () => {
    repo.findPublicBySlug.mockResolvedValue({
      id: 'v1',
      companyId: 'tenant-A',
      title: 'Backend Sr.',
      location: 'San Salvador',
      employmentMode: 'Híbrido',
      salaryMin: { toNumber: () => 2200 },
      salaryMax: { toNumber: () => 2800 },
      openings: 2,
      description: 'desc',
      publicSlug: 'backend-sr-abc123',
      company: { name: 'Acme' },
      process: { name: 'Desarrollo' },
    } as never);
    const res = await service.getPublic('backend-sr-abc123');
    expect(res.companyName).toBe('Acme');
    expect(res.salaryMin).toBe(2200);
    expect(res.salaryMax).toBe(2800);
  });

  it('getPublic lanza NotFound si la plaza no existe o no está OPEN', async () => {
    repo.findPublicBySlug.mockResolvedValue(null as never);
    await expect(service.getPublic('no-existe')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('resolveOpenBySlug devuelve id y tenant de la plaza abierta', async () => {
    repo.findPublicBySlug.mockResolvedValue({ id: 'v1', companyId: 'tenant-A' } as never);
    await expect(service.resolveOpenBySlug('slug')).resolves.toEqual({
      id: 'v1',
      companyId: 'tenant-A',
    });
  });
});
