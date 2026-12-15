import { cn } from '@/lib/utils';

/** Fila de criterio de rúbrica: nombre + peso + barra. Obligatoria = esmeralda, deseable = índigo. */
export function CriterioBarra({
  nombre,
  peso,
  obligatorio,
}: {
  nombre: string;
  peso: number;
  obligatorio: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="flex items-center gap-2 text-ink">
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              obligatorio ? 'bg-success' : 'bg-brand',
            )}
          />
          {nombre}
        </span>
        <span className="tabular-nums font-medium text-ink-muted">{peso}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full', obligatorio ? 'bg-success' : 'bg-brand')}
          style={{ width: `${peso * 2.4}%` }}
        />
      </div>
    </div>
  );
}
