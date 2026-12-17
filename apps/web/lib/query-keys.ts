/**
 * Llaves de caché de TanStack Query, centralizadas para que invalidar sea consistente. Cada vista
 * usa su llave; una mutación invalida la(s) que correspondan. Así los datos se comparten entre
 * pantallas y no se re-pide lo mismo en cada navegación.
 */
export const qk = {
  session: ['session'] as const,
  vacancies: ['vacancies'] as const,
  processes: ['processes'] as const,
  ranking: (vacancyId: string) => ['ranking', vacancyId] as const,
  duplicates: (vacancyId: string) => ['duplicates', vacancyId] as const,
  duplicateCompare: (vacancyId: string, left: string, right: string) =>
    ['duplicate-compare', vacancyId, left, right] as const,
};
