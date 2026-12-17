/**
 * Reglas deterministas de detección de duplicados (Capa 1 del MVP). Funciones PURAS, sin framework
 * ni DB: comparan la identidad declarada (correo, teléfono, nombre) de las postulaciones de una misma
 * plaza. No deciden nada — producen una señal con confianza y evidencia que el head hunter revisa en
 * el comparador (principio rector: la IA/regla marca, la persona decide). La Capa 2 (IA) es fase 2.
 */

/** Identidad mínima de una postulación que necesitan las reglas. */
export interface RuleIdentity {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
}

/** Una coincidencia detectada entre una postulación y otra previa de la misma plaza. */
export interface RuleMatch {
  matchedApplicationId: string;
  confidence: number;
  evidence: string;
}

/** minúsculas, sin acentos/ñ, sin puntuación suelta, espacios colapsados. */
function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita diacríticos (acentos, tilde de la ñ)
    .toLowerCase()
    .replace(/[.,_'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeEmail(s: string): string {
  return s.trim().toLowerCase();
}

/**
 * Solo dígitos, comparando los últimos 8 (número local de El Salvador) para ignorar el código de
 * país (+503) y separadores. Menos de 7 dígitos se considera no comparable (devuelve null).
 */
function normalizePhone(s: string | null): string | null {
  if (!s) return null;
  const digits = s.replace(/\D/g, '');
  if (digits.length < 7) return null;
  return digits.slice(-8);
}

// Peso (confianza) de cada señal. El correo es la señal más fuerte; el nombre, la más débil.
const W_EMAIL = 1.0;
const W_PHONE = 0.9;
const W_NAME = 0.6;

/**
 * Compara una postulación `target` contra `others` (las demás de la plaza) y devuelve las
 * coincidencias por reglas. La confianza es la señal más fuerte; si coinciden dos o más señales se
 * sube un poco (sin pasar de 1). `others` debe excluir a la propia `target`.
 */
export function matchByRules(target: RuleIdentity, others: RuleIdentity[]): RuleMatch[] {
  const email = normalizeEmail(target.email);
  const phone = normalizePhone(target.phone);
  const name = normalizeText(target.fullName);

  const matches: RuleMatch[] = [];

  for (const other of others) {
    if (other.id === target.id) continue;

    const signals: string[] = [];
    const weights: number[] = [];

    if (email && normalizeEmail(other.email) === email) {
      signals.push('mismo correo');
      weights.push(W_EMAIL);
    }
    const otherPhone = normalizePhone(other.phone);
    if (phone && otherPhone && otherPhone === phone) {
      signals.push('mismo teléfono');
      weights.push(W_PHONE);
    }
    if (name && normalizeText(other.fullName) === name) {
      signals.push('mismo nombre');
      weights.push(W_NAME);
    }

    if (weights.length === 0) continue;

    let confidence = Math.max(...weights);
    if (weights.length >= 2) confidence = Math.min(1, confidence + 0.1);
    confidence = Math.round(confidence * 100) / 100;

    const evidence = capitalize(signals.join('; '));
    matches.push({ matchedApplicationId: other.id, confidence, evidence });
  }

  return matches;
}

function capitalize(s: string): string {
  return s.length === 0 ? s : s[0].toUpperCase() + s.slice(1);
}
