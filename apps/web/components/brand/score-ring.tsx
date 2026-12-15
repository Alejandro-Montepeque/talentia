import { cn } from '@/lib/utils';

function colorFor(score: number) {
  if (score >= 85) return '#0E8F6A';
  if (score >= 70) return '#4F46E5';
  if (score >= 50) return '#B4790A';
  return '#E04F5F';
}

/** Anillo con el score (0–100) de la IA. */
export function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const stroke = size >= 56 ? 6 : 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (Math.max(0, Math.min(100, score)) / 100) * c;
  const color = colorFor(score);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ECE8E1" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn('font-display font-bold leading-none', size >= 56 ? 'text-lg' : 'text-sm')}
          style={{ color }}
        >
          {score}
        </span>
      </div>
    </div>
  );
}
