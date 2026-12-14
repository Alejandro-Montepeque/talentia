/**
 * Tipos y contratos compartidos entre el frontend (apps/web) y el backend (apps/api).
 * Mantener aquí SOLO cosas que ambos lados necesitan (enums, DTOs de request/response).
 */

/**
 * Roles del MVP (Fase 1). Más roles llegan en fases posteriores.
 * Objeto `const` (no `enum`) para ser interoperable con el enum que genera Prisma.
 */
export const Role = {
  ADMIN_RH: 'ADMIN_RH',
  HEAD_HUNTER: 'HEAD_HUNTER',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

/** Usuario tal como lo consume el frontend (sin datos sensibles). */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  companyId: string;
}

/** Claims que viajan dentro del JWT. `tenantId` = companyId (aislamiento por tenant). */
export interface JwtPayload {
  sub: string;
  tenantId: string;
  role: Role;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterCompanyRequest {
  companyName: string;
  adminName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface UpdateUserRequest {
  role?: Role;
  isActive?: boolean;
}

export interface CompanyProfile {
  id: string;
  name: string;
  planId: string;
}
