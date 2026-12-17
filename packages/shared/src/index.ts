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

/* ── Plazas y rúbrica (hito 3) ─────────────────────────────────────────────
 * La plaza cuelga de un proceso (ADR 0003) y define su propia rúbrica. El link público
 * (publicSlug) expone la plaza a los candidatos sin cuenta. El scoring (hito 4) es aparte.
 */

/** Estado de la plaza. Solo OPEN acepta postulaciones y es visible por el link público. */
export const VacancyStatus = {
  DRAFT: 'DRAFT',
  OPEN: 'OPEN',
  PAUSED: 'PAUSED',
  CLOSED: 'CLOSED',
} as const;
export type VacancyStatus = (typeof VacancyStatus)[keyof typeof VacancyStatus];
export const vacancyStatusSchema = z.enum([
  VacancyStatus.DRAFT,
  VacancyStatus.OPEN,
  VacancyStatus.PAUSED,
  VacancyStatus.CLOSED,
]);

/** Tipo de criterio: obligatorio (descarta si no cumple) o deseable (suma). */
export const RubricKind = {
  REQUIRED: 'REQUIRED',
  DESIRED: 'DESIRED',
} as const;
export type RubricKind = (typeof RubricKind)[keyof typeof RubricKind];
export const rubricKindSchema = z.enum([RubricKind.REQUIRED, RubricKind.DESIRED]);

/** Criterio de la rúbrica tal como entra en create/update de la plaza. */
export const rubricCriterionSchema = z.object({
  kind: rubricKindSchema,
  label: z.string().trim().min(2, 'El criterio necesita una descripción').max(160),
  weight: z.number().int().min(1, 'El peso mínimo es 1').max(100, 'El peso máximo es 100'),
});
export type RubricCriterionInput = z.infer<typeof rubricCriterionSchema>;

/** Rango salarial opcional (USD / mes; El Salvador es dolarizado). */
const salaryField = z.number().nonnegative('El salario no puede ser negativo').nullish();

export const createVacancySchema = z
  .object({
    processId: z.string().min(1, 'La plaza debe pertenecer a un proceso'),
    title: z.string().trim().min(2, 'El puesto necesita un título').max(160),
    location: z.string().trim().max(120).nullish(),
    employmentMode: z.string().trim().max(60).nullish(),
    salaryMin: salaryField,
    salaryMax: salaryField,
    openings: z.number().int().min(1, 'Al menos una vacante').max(999),
    description: z.string().trim().min(10, 'Describe la plaza (al menos unas palabras)').max(4000),
    /** Al crear solo se permite dejarla en borrador o publicarla. */
    status: z.enum([VacancyStatus.DRAFT, VacancyStatus.OPEN]),
    criteria: z.array(rubricCriterionSchema).min(1, 'Agrega al menos un criterio a la rúbrica'),
  })
  .refine((v) => v.salaryMin == null || v.salaryMax == null || v.salaryMax >= v.salaryMin, {
    message: 'El salario máximo no puede ser menor que el mínimo',
    path: ['salaryMax'],
  });
export type CreateVacancyRequest = z.infer<typeof createVacancySchema>;

/** Actualización: todo opcional. Si llega `criteria`, reemplaza la rúbrica completa. */
export const updateVacancySchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    location: z.string().trim().max(120).nullish(),
    employmentMode: z.string().trim().max(60).nullish(),
    salaryMin: salaryField,
    salaryMax: salaryField,
    openings: z.number().int().min(1).max(999).optional(),
    description: z.string().trim().min(10).max(4000).optional(),
    status: vacancyStatusSchema.optional(),
    criteria: z.array(rubricCriterionSchema).min(1, 'La rúbrica necesita al menos un criterio').optional(),
  })
  .refine((v) => v.salaryMin == null || v.salaryMax == null || v.salaryMax >= v.salaryMin, {
    message: 'El salario máximo no puede ser menor que el mínimo',
    path: ['salaryMax'],
  });
export type UpdateVacancyRequest = z.infer<typeof updateVacancySchema>;

/** Criterio persistido, con orden explícito. */
export interface RubricCriterionResponse {
  id: string;
  kind: RubricKind;
  label: string;
  weight: number;
  position: number;
}

/** Plaza completa con su rúbrica (vista interna del head hunter). */
export interface VacancyResponse {
  id: string;
  companyId: string;
  processId: string;
  processName: string;
  title: string;
  location: string | null;
  employmentMode: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  openings: number;
  description: string;
  status: VacancyStatus;
  publicSlug: string;
  criteria: RubricCriterionResponse[];
  applicationCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Fila del listado de plazas (sin la rúbrica completa). */
export interface VacancySummary {
  id: string;
  processId: string;
  processName: string;
  title: string;
  location: string | null;
  employmentMode: string | null;
  status: VacancyStatus;
  publicSlug: string;
  applicationCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Lo que ve el candidato en el link público (sin datos internos del tenant). */
export interface PublicVacancyResponse {
  companyName: string;
  processName: string;
  title: string;
  location: string | null;
  employmentMode: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  openings: number;
  description: string;
  publicSlug: string;
}

/* ── Postulaciones (hito 3) ────────────────────────────────────────────────
 * Entran por el link público (sin cuenta). El CV (PDF) se sube aparte como multipart;
 * aquí viajan solo los campos de texto del formulario.
 */

/** Convierte "" (campo vacío de un form multipart) en undefined antes de validar. */
const emptyToUndefined = (v: unknown) => (v === '' || v == null ? undefined : v);

export const createApplicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Ingresa tu nombre completo').max(160),
  email: z.string().trim().email('Correo inválido'),
  phone: z.preprocess(emptyToUndefined, z.string().trim().max(40).optional()),
  salaryExpectation: z.preprocess(
    emptyToUndefined,
    z.coerce.number().nonnegative('La expectativa no puede ser negativa').optional(),
  ),
});
export type CreateApplicationRequest = z.infer<typeof createApplicationSchema>;

/** Confirmación que recibe el candidato tras postularse (sin datos del tenant). */
export interface ApplicationReceiptResponse {
  id: string;
  status: ApplicationStatus;
}

/** Postulación tal como la ve el head hunter en el listado de la plaza. */
export interface ApplicationSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  salaryExpectation: number | null;
  cvFileName: string;
  status: ApplicationStatus;
  createdAt: string;
}

/** Estado de una postulación. La decisión siempre la toma el head hunter. */
export const ApplicationStatus = {
  NEW: 'NEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;
export type ApplicationStatus = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

/** Decisión del head hunter sobre una postulación: aprobar o descartar (nunca la toma la IA). */
export const decideApplicationSchema = z.object({
  status: z.enum([ApplicationStatus.APPROVED, ApplicationStatus.REJECTED]),
});
export type DecideApplicationRequest = z.infer<typeof decideApplicationSchema>;

/** Resultado de un criterio frente a la rúbrica, tal como lo devuelve la IA. */
export const CriterionMet = {
  CUMPLE: 'CUMPLE',
  PARCIAL: 'PARCIAL',
  NO: 'NO',
} as const;
export type CriterionMet = (typeof CriterionMet)[keyof typeof CriterionMet];

/** Un criterio del desglose del score, con su peso y evidencia (así se muestra en el ranking). */
export interface RankingBreakdownItem {
  criterion: string;
  kind: RubricKind;
  met: CriterionMet;
  weight: number;
  evidence: string | null;
}

/** Una postulación con su score de IA, para el ranking del head hunter. `score` null = aún sin puntuar. */
export interface RankingCandidate {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  salaryExpectation: number | null;
  cvFileName: string;
  status: ApplicationStatus;
  score: number | null;
  justification: string | null;
  breakdown: RankingBreakdownItem[];
  duplicateCount: number;
  createdAt: string;
}

/** Ranking de una plaza: candidatos ordenados por score. La IA ordena; la persona decide. */
export interface RankingResponse {
  vacancyId: string;
  vacancyTitle: string;
  candidates: RankingCandidate[];
}

// ─── Duplicados (hito 6) ──────────────────────────────────────────────────────

/** Capa que detectó el posible duplicado: reglas (Capa 1, MVP) o IA (Capa 2, fase 2). */
export const DuplicateLayer = {
  RULES: 'RULES',
  AI: 'AI',
} as const;
export type DuplicateLayer = (typeof DuplicateLayer)[keyof typeof DuplicateLayer];

/** Decisión del head hunter sobre un posible duplicado. La IA marca; la persona decide. */
export const DuplicateResolution = {
  CONFIRMED: 'CONFIRMED',
  DISMISSED: 'DISMISSED',
} as const;
export type DuplicateResolution = (typeof DuplicateResolution)[keyof typeof DuplicateResolution];

/**
 * Resolver una marca de duplicado. `CONFIRMED` = es la misma persona; `DISMISSED` = son distintas.
 * `rejectApplicationId` (opcional, solo con CONFIRMED) descarta esa postulación: cuál se descarta
 * lo elige la persona, nunca la IA automáticamente.
 */
export const resolveDuplicateSchema = z.object({
  resolution: z.enum([DuplicateResolution.CONFIRMED, DuplicateResolution.DISMISSED]),
  rejectApplicationId: z.string().min(1).optional(),
});
export type ResolveDuplicateRequest = z.infer<typeof resolveDuplicateSchema>;

/** Postulación en su forma breve para el listado de posibles duplicados. */
export interface DuplicateCandidateBrief {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  cvFileName: string;
  status: ApplicationStatus;
  score: number | null;
}

/** Un par marcado como posible duplicado: la postulación nueva y la previa a la que se parece. */
export interface DuplicatePair {
  flagId: string;
  confidence: number;
  evidence: string;
  layer: DuplicateLayer;
  resolution: DuplicateResolution | null;
  createdAt: string;
  /** La postulación más nueva (sobre la que cuelga la marca). */
  application: DuplicateCandidateBrief;
  /** La postulación previa a la que se parece. */
  matched: DuplicateCandidateBrief;
}

/** Posibles duplicados de una plaza. Pendientes primero; los resueltos quedan como historial. */
export interface DuplicatesResponse {
  vacancyId: string;
  vacancyTitle: string;
  pairs: DuplicatePair[];
}

/** Candidato con todo su detalle para el comparador lado a lado (identidad + score + desglose). */
export interface ComparisonCandidate {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  salaryExpectation: number | null;
  cvFileName: string;
  status: ApplicationStatus;
  score: number | null;
  justification: string | null;
  breakdown: RankingBreakdownItem[];
  createdAt: string;
}

/** Comparación de 2 CVs lado a lado. La decisión (misma persona o no) es del head hunter. */
export interface DuplicateComparisonResponse {
  left: ComparisonCandidate;
  right: ComparisonCandidate;
}
