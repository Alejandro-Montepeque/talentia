import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Destello — la voz de la IA. Relleno, no trazo. */
export function Spark({ className, ...p }: P) {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" className={className} {...p}>
      <path d="M12 2l1.7 6.1a4 4 0 0 0 2.2 2.2L22 12l-6.1 1.7a4 4 0 0 0-2.2 2.2L12 22l-1.7-6.1a4 4 0 0 0-2.2-2.2L2 12l6.1-1.7a4 4 0 0 0 2.2-2.2L12 2z" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg width={28} height={28} viewBox="0 0 32 32" fill="none" className={className}>
      <rect width="32" height="32" rx="9" fill="url(#tg)" />
      <path d="M10 11h12M16 11v11" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="22.5" cy="20.5" r="2.4" fill="#22D3EE" />
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5B46C9" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export const Plazas = (p: P) => (
  <svg {...base} className={p.className}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
  </svg>
);

export const Procesos = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M4 6h16M4 12h10M4 18h7" />
    <circle cx="19" cy="15" r="2.5" />
  </svg>
);

export const Candidatos = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1" />
    <circle cx="9" cy="7" r="3.2" />
    <path d="M22 19v-1a4 4 0 0 0-3-3.8" />
  </svg>
);

export const Duplicados = (p: P) => (
  <svg {...base} className={p.className}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const Equipo = (p: P) => (
  <svg {...base} className={p.className}>
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </svg>
);

export const Download = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M12 3v12M7 11l5 5 5-5M5 21h14" />
  </svg>
);

export const Check = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const X = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

export const Flag = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M4 22V4M4 4h13l-2 4 2 4H4" />
  </svg>
);

export const Plus = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ChevronRight = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const Search = (p: P) => (
  <svg {...base} className={p.className}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);

export const MapPin = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
);

export const Money = (p: P) => (
  <svg {...base} className={p.className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v10M9.5 9.5a2.5 2 0 0 1 2.5-1.5c1.5 0 2.5.8 2.5 1.8s-1 1.7-2.5 1.7-2.5.7-2.5 1.7.9 1.8 2.5 1.8a2.6 2 0 0 0 2.5-1.5" />
  </svg>
);

export const Drag = (p: P) => (
  <svg {...base} className={p.className}>
    <circle cx="9" cy="6" r="1" fill="currentColor" />
    <circle cx="9" cy="12" r="1" fill="currentColor" />
    <circle cx="9" cy="18" r="1" fill="currentColor" />
    <circle cx="15" cy="6" r="1" fill="currentColor" />
    <circle cx="15" cy="12" r="1" fill="currentColor" />
    <circle cx="15" cy="18" r="1" fill="currentColor" />
  </svg>
);

export const Doc = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

export const Upload = (p: P) => (
  <svg {...base} className={p.className}>
    <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
  </svg>
);
