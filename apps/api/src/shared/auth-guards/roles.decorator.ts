import { SetMetadata } from '@nestjs/common';
import { Role } from '@talentia/shared';

export const ROLES_KEY = 'roles';

/** Restringe una ruta a los roles indicados (usado por el RolesGuard). */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
