import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { NotaIA } from '@/components/brand/nota-ia';
import { BarraDecision } from '@/components/brand/barra-decision';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/brand/avatar';
import { Download, Doc, Flag } from '@/components/brand/icons';
import { comparacion, type CampoComparado } from '@/lib/mock';

const matchTone: Record<CampoComparado['match'], Parameters<typeof Pill>[0]['tone']> = {
  igual: 'success',
  parcial: 'warning',
  distinto: 'neutral',
};
const matchLabel: Record<CampoComparado['match'], string> = {
  igual: 'Igual',
  parcial: 'Parcial',
  distinto: 'Distinto',
};

function CandidatoCabecera({ nombre, letra }: { nombre: string; letra: string }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={nombre} />
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] uppercase tracking-wide text-ink-faint">Candidato {letra}</p>
        <p className="truncate text-[14px] font-semibold text-ink">{nombre}</p>
      </div>
      <div className="flex gap-1.5">
        <Button variant="ghost" size="icon" aria-label="Ver CV">
          <Doc className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Descargar CV">
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default function DuplicadosPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Comparador de duplicados"
        subtitulo="Dos CVs que la IA marcó como posible duplicado. La decisión final es tuya."
      />

      <div className="flex items-center gap-3 rounded-2xl border border-warning/40 bg-warning-bg px-4 py-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning/20 text-warning-deep">
          <Flag className="h-4 w-4" />
        </span>
        <div className="flex-1">
          <p className="text-[14px] font-semibold text-warning-deep">Posible duplicado — 86%</p>
          <p className="text-[13px] text-warning-deep/80">
            Coinciden teléfono, empleador y una certificación con el mismo ID.
          </p>
        </div>
        <Pill tone="warning">Capa 1 · reglas</Pill>
      </div>

      <Panel className="overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-border">
          <div className="bg-surface p-4">
            <CandidatoCabecera nombre="José Luis Ramírez" letra="A" />
          </div>
          <div className="bg-surface p-4">
            <CandidatoCabecera nombre="J. Luis Ramírez G." letra="B" />
          </div>
        </div>

        <div className="divide-y divide-border border-t border-border">
          {comparacion.map((c) => (
            <div
              key={c.campo}
              className={`grid grid-cols-[132px_1fr_1fr] items-center gap-3 px-4 py-3 text-[13px] ${
                c.resaltado ? 'bg-ai-bg/50' : ''
              }`}
            >
              <div className="flex flex-col gap-1">
                <span className="text-ink-faint">{c.campo}</span>
                <Pill tone={matchTone[c.match]} className="w-max">
                  {matchLabel[c.match]}
                </Pill>
              </div>
              <span className="text-ink">{c.a}</span>
              <span className="text-ink">{c.b}</span>
            </div>
          ))}
        </div>
      </Panel>

      <NotaIA titulo="Por qué la IA lo marcó">
        El teléfono es idéntico, el empleador coincide (una versión abreviada de la otra) y ambos
        declaran la misma certificación AWS con el mismo ID. El nombre y la universidad coinciden
        parcialmente; los correos son distintos. Es una señal fuerte, no una certeza —{' '}
        <strong className="text-ink">confírmalo tú</strong>.
      </NotaIA>

      <Panel className="p-5">
        <BarraDecision
          siLabel="Es la misma persona"
          noLabel="Son distintas"
          nota="Marcar como duplicado fusiona el historial; nada se borra sin tu confirmación."
        />
      </Panel>
    </div>
  );
}
