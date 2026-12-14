import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestUser } from './tenant.types';

/**
 * Inyecta el `tenantId` (companyId) del usuario autenticado.
 * TODO repository debe filtrar por este valor: ningún query cruza empresas.
 */
export const CurrentTenant = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    return ctx.switchToHttp().getRequest<{ user: RequestUser }>().user.tenantId;
  },
);
