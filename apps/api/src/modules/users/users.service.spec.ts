import { ConflictException, NotFoundException } from '@nestjs/common';
import { Role } from '@talentia/shared';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<
    Pick<UsersRepository, 'findByTenant' | 'findOne' | 'findByEmail' | 'create' | 'update'>
  >;

  beforeEach(() => {
    repo = {
      findByTenant: jest.fn(),
      findOne: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    service = new UsersService(repo as unknown as UsersRepository);
  });

  it('lista SOLO usuarios del tenant pedido', async () => {
    repo.findByTenant.mockResolvedValue([]);
    await service.list('tenant-A');
    expect(repo.findByTenant).toHaveBeenCalledWith('tenant-A');
  });

  it('rechaza crear con correo duplicado', async () => {
    repo.findByEmail.mockResolvedValue({ id: 'u1' } as never);
    await expect(
      service.create('tenant-A', {
        name: 'Hunter',
        email: 'h@acme.com',
        password: 'password123',
        role: Role.HEAD_HUNTER,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('no deja actualizar un usuario de OTRA empresa (aislamiento por tenant)', async () => {
    // updateMany scoped por companyId → 0 filas afectadas si el usuario es de otro tenant
    repo.update.mockResolvedValue({ count: 0 } as never);
    await expect(
      service.update('tenant-A', 'user-de-tenant-B', { isActive: false }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repo.update).toHaveBeenCalledWith('tenant-A', 'user-de-tenant-B', { isActive: false });
  });
});
