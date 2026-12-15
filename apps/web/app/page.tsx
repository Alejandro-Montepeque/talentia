'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo, Spark } from '@/components/brand/icons';

const INTRO_MS = 4000;

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.push('/login'), INTRO_MS);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas p-8 text-center">
      <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-ai/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-violet/10 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center gap-8 animate-fade-in">
        <div className="flex items-center gap-2.5">
          <Logo className="h-8 w-8" />
          <span className="font-display text-xl font-bold tracking-tight text-ink">Talentia</span>
        </div>

        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ai-bg px-3 py-1 text-[12px] font-medium text-ai-text">
            <Spark className="h-3.5 w-3.5 text-ai-deep" />
            Reclutamiento con IA
          </span>
          <h1 className="font-display text-[44px] font-bold leading-[1.05] tracking-tight text-ink sm:text-[56px]">
            La IA explica.
            <br />
            Tú decides.
          </h1>
          <p className="mx-auto max-w-md text-[15px] leading-relaxed text-ink-muted">
            Publica una plaza, recibe CVs por un link y obtén un ranking con un score que se
            justifica. Filtra rápido; la decisión final siempre es tuya.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-brand transition hover:underline"
          >
            Entrar ahora →
          </Link>
          {/* Barra de progreso: se llena en INTRO_MS y luego redirige al login */}
          <div className="h-1 w-48 overflow-hidden rounded-full bg-border" aria-hidden>
            <div className="h-full origin-left rounded-full bg-brand animate-intro-bar" />
          </div>
          <p className="text-xs text-ink-faint">Te llevamos al inicio de sesión…</p>
        </div>
      </div>
    </main>
  );
}
