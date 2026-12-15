/**
 * Tipos y contratos compartidos entre el frontend (apps/web) y el backend (apps/api).
 * Mantener aquí SOLO cosas que ambos lados necesitan (enums, DTOs de request/response).
 *
 * Validación: los REQUESTS se definen como esquemas `zod` (única fuente de verdad) y su tipo
 * se infiere con `z.infer`. El front los usa para validar formularios; el backend, para validar
 * el request (ZodValidationPipe). Los RESPONSES siguen siendo interfaces (no se validan al salir).
 */
import { z } from 'zod';

/**
 * Roles del MVP (Fase 1). Más roles llegan en fases posteriores.
 * Objeto `const` (no `enum`) para ser interoperable con el enum que genera Prisma.
 */
export const Role = {
  ADMIN_RH: 'ADMIN_RH',
  HEAD_HUNTER: 'HEAD_HUNTER',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

/** Esquema del rol, reutilizable en otros esquemas. */
export const roleSchema = z.enum([Role.ADMIN_RH, Role.HEAD_HUNTER]);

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

export const registerCompanySchema = z.object({
  companyName: z.string().trim().min(2, 'El nombre de la empresa es muy corto'),
  adminName: z.string().trim().min(2, 'Tu nombre es muy corto'),
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(12, 'La contraseña debe tener al menos 12 caracteres'),
});
export type RegisterCompanyRequest = z.infer<typeof registerCompanySchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
});
export type LoginRequest = z.infer<typeof loginSchema>;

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

/* ── Procesos (hito 2) ─────────────────────────────────────────────────────
 * Proceso = flujo de etapas por tipo de puesto (definición, sin rúbrica — ADR 0003).
 * La rúbrica vive en la plaza (hito 3). La IA propone etapas; el humano decide (ADR 0004).
 */

/** Etapa tal como entra en create/update (la propone la IA o la edita el humano). */
export const processStageSchema = z.object({
  name: z.string().trim().min(2, 'La etapa necesita un nombre').max(120),
  note: z.string().trim().max(280).nullish(),
});
export type ProcessStageInput = z.infer<typeof processStageSchema>;

/** Etapa persistida, con orden explícito (position, base 0). */
export interface ProcessStageResponse {
  id: string;
  position: number;
  name: string;
  note: string | null;
}

export const createProcessSchema = z.object({
  name: z.string().trim().min(2, 'El proceso necesita un nombre').max(120),
  category: z.string().trim().min(2, 'La categoría es obligatoria').max(80),
  description: z
    .string()
    .trim()
    .min(10, 'Describe el proceso (al menos unas palabras)')
    .max(4000),
  /** Orden del arreglo = orden de las etapas. Al menos una. */
  stages: z.array(processStageSchema).min(1, 'Agrega al menos una etapa al flujo'),
});
export type CreateProcessRequest = z.infer<typeof createProcessSchema>;

/** Actualización: todo opcional. Si llega `stages`, reemplaza el flujo completo. */
export const updateProcessSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(10).max(4000).optional(),
  stages: z.array(processStageSchema).min(1, 'El flujo necesita al menos una etapa').optional(),
});
export type UpdateProcessRequest = z.infer<typeof updateProcessSchema>;

/** Proceso completo con sus etapas ordenadas. */
export interface ProcessResponse {
  id: string;
  companyId: string;
  name: string;
  category: string;
  description: string;
  stages: ProcessStageResponse[];
  createdAt: string;
  updatedAt: string;
}

/** Fila del listado de procesos (sin el detalle de cada etapa). */
export interface ProcessSummary {
  id: string;
  name: string;
  category: string;
  stageCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Pide a la IA que proponga etapas desde una descripción en lenguaje natural. */
export const proposeStagesSchema = z.object({
  description: z.string().trim().min(10, 'Describe el proceso para proponer etapas').max(4000),
});
export type ProposeStagesRequest = z.infer<typeof proposeStagesSchema>;

/** Etapas propuestas (recomendación; el head hunter las edita antes de guardar). */
export interface ProposeStagesResponse {
  stages: ProcessStageInput[];
}
