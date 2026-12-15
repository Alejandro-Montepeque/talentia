import { Panel } from '@/components/brand/panel';

/**
 * Las postulaciones se abren por el link de una plaza concreta (/postular/[slug]).
 * Entrar a /postular sin slug no apunta a ninguna plaza.
 */
export default function PostularSinSlugPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5">
      <Panel className="max-w-sm p-8 text-center">
        <h1 className="text-[18px] font-semibold text-ink">Link incompleto</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Para postularte necesitas el link completo de la plaza. Pídeselo a quien te compartió la
          vacante.
        </p>
      </Panel>
    </div>
  );
}
