import type {
  ApplicationSummary,
  AuthResponse,
  CreateProcessRequest,
  CreateVacancyRequest,
  DecideApplicationRequest,
  DuplicateComparisonResponse,
  DuplicatesResponse,
  LoginRequest,
  ProcessResponse,
  ProcessSummary,
  ProposeStagesResponse,
  PublicVacancyResponse,
  RankingResponse,
  RegisterCompanyRequest,
  ResolveDuplicateRequest,
  Role,
  UpdateProcessRequest,
  UpdateVacancyRequest,
  VacancyResponse,
  VacancySummary,
} from '@talentia/shared';

/** Claims del JWT que devuelve GET /auth/me (no es un AuthUser completo). */
export interface SessionClaims {
  id: string;
  email: string;
  role: Role;
  tenantId: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const TOKEN_KEY = 'talentia_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(msg ?? `Error ${res.status}`);
  }
  // 204 (p. ej. DELETE) no trae cuerpo.
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  registerCompany: (data: RegisterCompanyRequest) =>
    request<AuthResponse>('/auth/register-company', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data: LoginRequest) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request<SessionClaims>('/auth/me'),

  // Procesos (hito 2)
  listProcesses: () => request<ProcessSummary[]>('/processes'),
  getProcess: (id: string) => request<ProcessResponse>(`/processes/${id}`),
  createProcess: (data: CreateProcessRequest) =>
    request<ProcessResponse>('/processes', { method: 'POST', body: JSON.stringify(data) }),
  updateProcess: (id: string, data: UpdateProcessRequest) =>
    request<ProcessResponse>(`/processes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteProcess: (id: string) => request<void>(`/processes/${id}`, { method: 'DELETE' }),
  proposeStages: (description: string) =>
    request<ProposeStagesResponse>('/processes/propose-stages', {
      method: 'POST',
      body: JSON.stringify({ description }),
    }),

  // Plazas (hito 3)
  listVacancies: () => request<VacancySummary[]>('/vacancies'),
  getVacancy: (id: string) => request<VacancyResponse>(`/vacancies/${id}`),
  createVacancy: (data: CreateVacancyRequest) =>
    request<VacancyResponse>('/vacancies', { method: 'POST', body: JSON.stringify(data) }),
  updateVacancy: (id: string, data: UpdateVacancyRequest) =>
    request<VacancyResponse>(`/vacancies/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteVacancy: (id: string) => request<void>(`/vacancies/${id}`, { method: 'DELETE' }),

  // Postulaciones (hito 3)
  listApplications: (vacancyId: string) =>
    request<ApplicationSummary[]>(`/vacancies/${vacancyId}/applications`),
  getRanking: (vacancyId: string) =>
    request<RankingResponse>(`/vacancies/${vacancyId}/applications/ranking`),
  decideApplication: (vacancyId: string, id: string, data: DecideApplicationRequest) =>
    request<void>(`/vacancies/${vacancyId}/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  reanalyzeApplication: (vacancyId: string, id: string) =>
    request<void>(`/vacancies/${vacancyId}/applications/${id}/reanalyze`, { method: 'POST' }),

  // Duplicados — Capa 1 (reglas) + comparador (hito 6)
  listDuplicates: (vacancyId: string) =>
    request<DuplicatesResponse>(`/vacancies/${vacancyId}/duplicates`),
  compareDuplicates: (vacancyId: string, left: string, right: string) =>
    request<DuplicateComparisonResponse>(
      `/vacancies/${vacancyId}/duplicates/compare?left=${encodeURIComponent(left)}&right=${encodeURIComponent(right)}`,
    ),
  resolveDuplicate: (vacancyId: string, flagId: string, data: ResolveDuplicateRequest) =>
    request<void>(`/vacancies/${vacancyId}/duplicates/${flagId}/resolve`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Superficie pública (sin token): lo que ve y envía el candidato por el link.
  publicGetVacancy: (slug: string) =>
    request<PublicVacancyResponse>(`/public/vacancies/${slug}`),
  publicApply: (slug: string, form: FormData) => publicApplyRequest(slug, form),
};

/** POST multipart (CV + campos) al endpoint público. No pasa por `request` (no es JSON). */
async function publicApplyRequest(slug: string, form: FormData): Promise<{ id: string }> {
  const res = await fetch(`${API_URL}/api/public/vacancies/${slug}/applications`, {
    method: 'POST',
    body: form, // el navegador pone el Content-Type con el boundary
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(msg ?? `Error ${res.status}`);
  }
  return res.json() as Promise<{ id: string }>;
}
