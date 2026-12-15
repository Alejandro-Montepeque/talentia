import { randomBytes } from 'node:crypto';

/**
 * Genera el slug del link público a partir del título, con un sufijo aleatorio corto para
 * garantizar unicidad global (dos empresas pueden abrir "Backend Sr."). Sin acentos ni símbolos.
 */
export function slugifyTitle(title: string): string {
  const base = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = randomBytes(3).toString('hex');
  return `${base || 'plaza'}-${suffix}`;
}
