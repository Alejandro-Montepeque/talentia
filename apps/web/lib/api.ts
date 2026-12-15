import type {
  AuthResponse,
  CreateProcessRequest,
  LoginRequest,
  ProcessResponse,
  ProcessSummary,
  ProposeStagesResponse,
  RegisterCompanyRequest,
  Role,
  UpdateProcessRequest,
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
};
