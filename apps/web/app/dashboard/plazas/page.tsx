import Link from 'next/link';
import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { ChipIA } from '@/components/brand/chip-ia';
import { ScoreRing } from '@/components/brand/score-ring';
import { Button } from '@/components/ui/button';
import { MapPin, Plus, Flag, ChevronRight } from '@/components/brand/icons';
import { plazas, type EstadoPlaza } from '@/lib/mock';

const estadoTone: Record<EstadoPlaza, Parameters<typeof Pill>[0]['tone']> = {
  abierta: 'success',
  pausada: 'warning',
  cerrada: 'neutral',
};

const estadoLabel: Record<EstadoPlaza, string> = {
  abierta: 'Abierta',
  pausada: 'Pausada',
  cerrada: 'Cerrada',
};

export default function PlazasPage() {
  return (
    <div className="space-y-6">
      <PageHeader titulo="Plazas" subtitulo="Tus vacantes abiertas y lo que la IA ya ordenó para ti.">
        <Link href="/dashboard/plazas/crear">
          <Button>
            <Plus className="h-4 w-4" />
            Nueva plaza
          </Button>
        </Link>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2">
        {plazas.map((p) => (
          <Panel key={p.id} className="flex flex-col gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <Pill tone="violet">{p.proceso}</Pill>
                  <Pill tone={estadoTone[p.estado]}>{estadoLabel[p.estado]}</Pill>
                </div>
                <h3 className="truncate text-[17px] font-semibold text-ink">{p.titulo}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-muted">
                  <MapPin className="h-3.5 w-3.5" />
                  {p.ubicacion} · {p.modalidad}
                </p>
              </div>
              <div className="shrink-0 text-center">
                <ScoreRing score={p.topScore} size={56} />
                <p className="mt-1 text-[10.5px] uppercase tracking-wide text-ink-faint">top</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
              {p.cvsNuevos > 0 ? (
                <ChipIA>{p.cvsNuevos} CVs nuevos por revisar</ChipIA>
              ) : (
                <Pill>Sin CVs nuevos</Pill>
              )}
              <Pill>{p.cvsTotal} en total</Pill>
              {p.posiblesDuplicados > 0 && (
                <Pill tone="warning">
                  <Flag className="h-3 w-3" />
                  {p.posiblesDuplicados} posible{p.posiblesDuplicados > 1 ? 's' : ''} dup.
                </Pill>
              )}
            </div>

            <Link
              href="/dashboard/candidatos"
              className="flex items-center justify-between rounded-xl bg-muted px-3.5 py-2.5 text-[13px] font-medium text-brand-strong transition hover:bg-[#EEF0FF]"
            >
              Ver ranking de candidatos
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Panel>
        ))}
      </div>
    </div>
  );
}
