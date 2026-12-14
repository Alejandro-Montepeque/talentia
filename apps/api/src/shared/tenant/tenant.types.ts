import { Role } from '@talentia/shared';

/**
 * Usuario autenticado que viaja en `request.user` tras validar el JWT.
 * `tenantId` (= companyId) es la clave de aislamiento por empresa.
 */
export interface RequestUser {
  id: string;
  tenantId: string;
  role: Role;
  email: string;
}
