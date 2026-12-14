import { NotFoundException } from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CompaniesRepository } from './companies.repository';

describe('CompaniesService', () => {
  let service: CompaniesService;
  let repo: jest.Mocked<Pick<CompaniesRepository, 'findById' | 'update'>>;

  beforeEach(() => {
    repo = { findById: jest.fn(), update: jest.fn() };
    service = new CompaniesService(repo as unknown as CompaniesRepository);
  });

  it('devuelve la empresa del tenant', async () => {
    repo.findById.mockResolvedValue({ id: 'c1', name: 'Acme' } as never);
    await expect(service.getById('c1')).resolves.toMatchObject({ id: 'c1' });
    expect(repo.findById).toHaveBeenCalledWith('c1');
  });

  it('lanza NotFound si la empresa no existe', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.getById('x')).rejects.toBeInstanceOf(NotFoundException);
  });
});
