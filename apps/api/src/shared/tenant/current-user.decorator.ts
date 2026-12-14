import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestUser } from './tenant.types';

/** Inyecta el usuario autenticado completo del request. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestUser => {
    return ctx.switchToHttp().getRequest<{ user: RequestUser }>().user;
  },
);
