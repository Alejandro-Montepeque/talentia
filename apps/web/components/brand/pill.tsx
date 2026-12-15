import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'brand' | 'ai' | 'success' | 'danger' | 'warning' | 'violet';

const tones: Record<Tone, string> = {
  neutral: 'bg-muted text-ink-muted',
  brand: 'bg-[#EEF0FF] text-brand-strong',
  ai: 'bg-ai-bg text-ai-text',
  success: 'bg-success-bg text-success-deep',
  danger: 'bg-danger-bg text-danger-deep',
  warning: 'bg-warning-bg text-warning-deep',
  violet: 'bg-[#F1ECFE] text-violet',
};

export function Pill({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
