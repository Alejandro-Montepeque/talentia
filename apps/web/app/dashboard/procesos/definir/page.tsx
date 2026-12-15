import Link from 'next/link';
import { Panel, Paso } from '@/components/brand/panel';
import { ChipIA } from '@/components/brand/chip-ia';
import { NotaIA } from '@/components/brand/nota-ia';
import { EtapaFila } from '@/components/brand/etapa-fila';
import { Button } from '@/components/ui/button';
import { Spark, Plus, ChevronRight } from '@/components/brand/icons';
import { etapasDesarrollo } from '@/lib/mock';

export default function DefinirProcesoPage() {
  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-[13px] text-ink-faint">
        <Link href="/dashboard/procesos" className="hover:text-ink">
          Procesos
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink-soft">Nuevo proceso</span>
      </nav>

      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-ink">Definir proceso</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Descríbelo en tus palabras; la IA lo convierte en etapas. La rúbrica se define después, en
          cada plaza.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        {/* Izquierda: definición */}
        <div className="space-y-6">
          <Panel className="space-y-4 p-5">
            <Paso n={1}>Datos del proceso</Paso>
            <div>
              <label className="lbl">Nombre del proceso</label>
              <input className="fld" defaultValue="Desarrollo" placeholder="p. ej. Desarrollo" />
            </div>
            <div>
              <label className="lbl">Categoría</label>
              <input className="fld" defaultValue="Tecnología" placeholder="p. ej. Tecnología" />
            </div>
          </Panel>

          <Panel className="space-y-4 p-5">
            <Paso n={2}>Descríbelo en tus palabras</Paso>
            <p className="text-[13px] text-ink-muted">
              ¿Cómo es el procedimiento de selección de este tipo de puesto? La IA lo convierte en
              etapas.
            </p>
            <textarea
              className="fld min-h-[150px] resize-y leading-relaxed"
              defaultValue="Recibimos CVs por el link, filtramos con el score de la IA, los que pasan hacen una prueba técnica, luego una entrevista con el líder técnico del área y al final se hace la oferta."
            />
            <Button variant="secondary" className="w-full">
              <Spark className="h-4 w-4 text-ai-deep" />
              Proponer etapas con IA
            </Button>
          </Panel>
        </div>

        {/* Derecha: etapas propuestas */}
        <Panel className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <Paso n={3}>Etapas del flujo</Paso>
            <ChipIA>Propuesta por IA</ChipIA>
          </div>

          <NotaIA>
            Propuse estas {etapasDesarrollo.length} etapas desde tu descripción. La rúbrica (qué se
            evalúa) se define en cada plaza — backend y devops piden distinto. Puedes reordenar,
            editar o quitar etapas.
          </NotaIA>

          <div className="space-y-2.5">
            {etapasDesarrollo.map((e, i) => (
              <EtapaFila key={e.nombre} n={i + 1} nombre={e.nombre} nota={e.nota} />
            ))}
          </div>

          <button className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2.5 text-[13px] font-medium text-ink-muted transition hover:border-brand/40 hover:text-brand">
            <Plus className="h-4 w-4" />
            Agregar etapa
          </button>

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button variant="outline" className="flex-1">
              Cancelar
            </Button>
            <Button className="flex-1">Guardar proceso</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
