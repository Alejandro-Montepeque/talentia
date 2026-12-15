import { cn } from '@/lib/utils';
import { Spark } from './icons';

/** Chip que marca la voz de la IA: fondo aqua + destello. */
export function ChipIA({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-ai-bg px-2.5 py-1 text-[11.5px] font-medium text-ai-text',
        className,
      )}
    >
      <Spark className="h-3.5 w-3.5 text-ai-deep" />
      {children}
    </span>
  );
}
