import { NotFoundException } from '@nestjs/common';
import { ProcessesService } from './processes.service';
import { ProcessesRepository } from './processes.repository';
import { StageProposer } from './stage-proposer';

describe('ProcessesService', () => {
  let service: ProcessesService;
  let repo: jest.Mocked<
    Pick<ProcessesRepository, 'findByTenant' | 'findOne' | 'create' | 'exists' | 'update' | 'delete'>
  >;
  let proposer: jest.Mocked<StageProposer>;

  beforeEach(() => {
    repo = {
      findByTenant: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      exists: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    proposer = { propose: jest.fn() };
    service = new ProcessesService(repo as unknown as ProcessesRepository, proposer);
  });

  it('lista SOLO procesos del tenant pedido', async () => {
    repo.findByTenant.mockResolvedValue([] as never);
    await service.list('tenant-A');
    expect(repo.findByTenant).toHaveBeenCalledWith('tenant-A');
  });

  it('get lanza NotFound si el proceso no es del tenant', async () => {
    repo.findOne.mockResolvedValue(null as never);
    await expect(service.get('tenant-A', 'proc-de-B')).rejects.toBeInstanceOf(NotFoundException);
    expect(repo.findOne).toHaveBeenCalledWith('tenant-A', 'proc-de-B');
  });

  it('create delega en el repo con el tenant correcto', async () => {
    const dto = {
      name: 'Desarrollo',
      category: 'Tecnología',
      description: 'Filtramos con IA y luego entrevista.',
      stages: [{ name: 'Recepción de CVs' }],
    };
    repo.create.mockResolvedValue({ id: 'p1' } as never);
    await service.create('tenant-A', dto as never);
    expect(repo.create).toHaveBeenCalledWith('tenant-A', dto);
  });

  it('no deja actualizar un proceso de OTRA empresa (aislamiento por tenant)', async () => {
    repo.exists.mockResolvedValue(0);
    await expect(
      service.update('tenant-A', 'proc-de-B', { name: 'x' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('actualiza cuando el proceso sí es del tenant', async () => {
    repo.exists.mockResolvedValue(1);
    repo.update.mockResolvedValue({ id: 'p1' } as never);
    await service.update('tenant-A', 'p1', { name: 'nuevo' });
    expect(repo.update).toHaveBeenCalledWith('tenant-A', 'p1', { name: 'nuevo' });
  });

  it('remove lanza NotFound si no se borró nada (proceso de otra empresa)', async () => {
    repo.delete.mockResolvedValue({ count: 0 } as never);
    await expect(service.remove('tenant-A', 'proc-de-B')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('proposeStages devuelve la propuesta del proposer sin persistir', async () => {
    proposer.propose.mockReturnValue([{ name: 'Recepción de CVs' }]);
    const res = await service.proposeStages('describo mi proceso de selección');
    expect(res).toEqual({ stages: [{ name: 'Recepción de CVs' }] });
    expect(repo.create).not.toHaveBeenCalled();
    expect(repo.update).not.toHaveBeenCalled();
  });
});
