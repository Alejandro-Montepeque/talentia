import { Drag } from './icons';

/** Fila de etapa del flujo de un proceso. */
export function EtapaFila({ n, nombre, nota }: { n: number; nombre: string; nota: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[13px] font-semibold text-brand-strong">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-medium text-ink">{nombre}</p>
        <p className="truncate text-xs text-ink-faint">{nota}</p>
      </div>
      <Drag className="h-4 w-4 shrink-0 text-ink-faint" />
    </div>
  );
}
