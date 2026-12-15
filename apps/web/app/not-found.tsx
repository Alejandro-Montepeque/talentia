import Link from 'next/link';
import { Logo } from '@/components/brand/icons';

/**
 * Pantalla 404 global: Next la renderiza para cualquier ruta que no exista
 * (y al llamar notFound()). No expone nada: solo ofrece volver a zona conocida.
 */
export default function NotFound() {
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
            Error 404
          </span>
          <h1 className="font-display text-[44px] font-bold leading-[1.05] tracking-tight text-ink sm:text-[56px]">
            Esta página
            <br />
            no existe.
          </h1>
          <p className="mx-auto max-w-md text-[15px] leading-relaxed text-ink-muted">
            La ruta que buscas no está disponible o se movió. Revisa la dirección o vuelve a un
            lugar conocido.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Ir al panel
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface"
          >
            Iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
