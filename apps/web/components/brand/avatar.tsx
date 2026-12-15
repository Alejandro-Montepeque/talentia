import { cn } from '@/lib/utils';

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function Avatar({
  name,
  className,
  onDark = false,
}: {
  name: string;
  className?: string;
  onDark?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        onDark ? 'bg-white/15 text-white' : 'bg-[#EEF0FF] text-brand-strong',
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
