import Link from 'next/link';
import { Panel, Paso } from '@/components/brand/panel';
import { ChipIA } from '@/components/brand/chip-ia';
import { CriterioBarra } from '@/components/brand/criterio-barra';
import { Pill } from '@/components/brand/pill';
import { Button } from '@/components/ui/button';
import { ChevronRight, Plus } from '@/components/brand/icons';
import { rubricaObligatorias, rubricaDeseables } from '@/lib/mock';

const total =
  [...rubricaObligatorias, ...rubricaDeseables].reduce((s, c) => s + c.peso, 0) || 0;

export default function CrearPlazaPage() {
  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-[13px] text-ink-faint">
        <Link href="/dashboard/procesos" className="hover:text-ink">
          Procesos
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>Desarrollo</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink-soft">Nueva plaza</span>
      </nav>

      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-ink">Crear plaza</h1>
        <p className="mt-1 text-sm text-ink-muted">
          La plaza pertenece a un proceso y sigue su flujo de etapas. La rúbrica se define aquí.
        </p>
      </div>

      <Panel className="flex flex-wrap items-center gap-3 p-4">
        <Paso n={1}>Proceso</Paso>
        <Pill tone="violet">Desarrollo · 5 etapas</Pill>
        <span className="text-[13px] text-ink-faint">
          La plaza hereda este flujo. ¿Otro proceso?{' '}
          <Link href="/dashboard/procesos" className="text-brand hover:underline">
            Cambiar
          </Link>
        </span>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        {/* Izquierda: datos de la plaza */}
        <div className="space-y-6">
          <Panel className="space-y-4 p-5">
            <Paso n={2}>Datos de la plaza</Paso>
            <div>
              <label className="lbl">Título del puesto</label>
              <input className="fld" defaultValue="Desarrollador Backend Sr." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="lbl">Ubicación</label>
                <input className="fld" defaultValue="San Salvador" />
              </div>
              <div>
                <label className="lbl">Modalidad</label>
                <input className="fld" defaultValue="Híbrido" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="lbl">Rango salarial (USD / mes)</label>
                <input className="fld" defaultValue="2,200 – 2,800" />
              </div>
              <div>
                <label className="lbl">Vacantes</label>
                <input className="fld" type="number" defaultValue={2} />
              </div>
            </div>
            <div>
              <label className="lbl">Descripción</label>
              <textarea
                className="fld min-h-[110px] resize-y leading-relaxed"
                defaultValue="Buscamos una persona con experiencia construyendo servicios en Node.js y TypeScript, sólida en PostgreSQL y APIs REST."
              />
            </div>
          </Panel>

          <Panel className="space-y-2 p-5">
            <label className="lbl">Link público de postulación</label>
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-muted px-3.5 py-2.5 text-[13px] text-ink-muted">
              <span className="truncate">talentia.app/p/acme/backend-sr</span>
              <Pill tone="success" className="ml-auto">
                Se genera al publicar
              </Pill>
            </div>
          </Panel>
        </div>

        {/* Derecha: rúbrica */}
        <Panel className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <Paso n={3}>Rúbrica</Paso>
            <ChipIA>Propuesta por IA</ChipIA>
          </div>
          <p className="text-[13px] text-ink-muted">
            Propia de esta plaza. La IA la propone desde la descripción; ajusta pesos, agrega o
            quita criterios.
          </p>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-success-deep">
              <span className="h-2 w-2 rounded-full bg-success" />
              Obligatorias
            </div>
            {rubricaObligatorias.map((c) => (
              <CriterioBarra key={c.nombre} nombre={c.nombre} peso={c.peso} obligatorio />
            ))}
          </div>

          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-brand-strong">
              <span className="h-2 w-2 rounded-full bg-brand" />
              Deseables
            </div>
            {rubricaDeseables.map((c) => (
              <CriterioBarra key={c.nombre} nombre={c.nombre} peso={c.peso} obligatorio={false} />
            ))}
          </div>

          <button className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2.5 text-[13px] font-medium text-ink-muted transition hover:border-brand/40 hover:text-brand">
            <Plus className="h-4 w-4" />
            Agregar criterio
          </button>

          <div className="flex items-center justify-between rounded-xl bg-muted px-3.5 py-2.5 text-[13px]">
            <span className="text-ink-muted">Peso total</span>
            <span className={total === 100 ? 'font-semibold text-success-deep' : 'font-semibold text-warning-deep'}>
              {total}%
            </span>
          </div>

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button variant="outline" className="flex-1">
              Guardar borrador
            </Button>
            <Button className="flex-1">Publicar plaza</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
