'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Avatar } from './avatar';
import { Candidatos, Duplicados, Equipo, Logo, Plazas, Procesos } from './icons';
import type { ComponentType, SVGProps } from 'react';

type Item = { href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> };

const NAV: Item[] = [
  { href: '/dashboard/plazas', label: 'Plazas', icon: Plazas },
  { href: '/dashboard/procesos', label: 'Procesos', icon: Procesos },
  { href: '/dashboard/candidatos', label: 'Candidatos', icon: Candidatos },
  { href: '/dashboard/duplicados', label: 'Duplicados', icon: Duplicados },
  { href: '/dashboard/equipo', label: 'Equipo', icon: Equipo },
];

export function Sidebar({
  email,
  role,
  onLogout,
}: {
  email?: string;
  role?: string;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="rail-gradient sticky top-0 flex h-screen w-[236px] shrink-0 flex-col text-white/80 shadow-rail">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <Logo />
        <span className="font-display text-lg font-bold tracking-tight text-white">Talentia</span>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                active ? 'bg-white/10 font-medium text-white' : 'hover:bg-white/5 hover:text-white',
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-ai" />
              )}
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
          <Avatar name={email ?? 'Usuario'} onDark />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-white">{email ?? 'Usuario'}</p>
            <p className="truncate text-[11px] uppercase tracking-wide text-white/50">
              {role === 'ADMIN_RH' ? 'Admin RH' : 'Head hunter'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-1 w-full rounded-xl px-3 py-2 text-left text-[13px] text-white/60 transition hover:bg-white/5 hover:text-white"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
