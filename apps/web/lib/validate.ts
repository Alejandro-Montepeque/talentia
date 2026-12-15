import type { ZodSchema } from 'zod';

/** Errores de formulario por nombre de campo (el primer error de cada campo). */
export type FieldErrors = Record<string, string>;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: FieldErrors };

/**
 * Valida `data` contra un esquema zod de `@talentia/shared` (el mismo que usa el backend).
 * Devuelve los datos ya normalizados (trim, etc.) o un mapa de errores por campo.
 */
export function validateForm<T>(schema: ZodSchema<T>, data: unknown): ValidationResult<T> {
  const res = schema.safeParse(data);
  if (res.success) return { ok: true, data: res.data };
  const errors: FieldErrors = {};
  for (const issue of res.error.issues) {
    const key = issue.path[0]?.toString() ?? '_';
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
