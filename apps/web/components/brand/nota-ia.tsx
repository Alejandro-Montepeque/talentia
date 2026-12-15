import { cn } from '@/lib/utils';
import { Spark } from './icons';

/** Nota con el porqué/evidencia de la IA. Siempre que la IA afirme algo. */
export function NotaIA({
  children,
  titulo = 'La IA explica',
  className,
}: {
  children: React.ReactNode;
  titulo?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-ai/30 bg-ai-bg/60 p-3.5 text-[13px] leading-relaxed text-ink-soft',
        className,
      )}
    >
      <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-ai-text">
        <Spark className="h-3.5 w-3.5 text-ai-deep" />
        {titulo}
      </div>
      {children}
    </div>
  );
}
