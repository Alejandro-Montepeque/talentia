import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { ChipIA } from '@/components/brand/chip-ia';
import { ScoreRing } from '@/components/brand/score-ring';
import { BarraDecision } from '@/components/brand/barra-decision';
import { Button } from '@/components/ui/button';
import { Download, Doc, Flag, Check, X, Spark } from '@/components/brand/icons';
import { candidatos, desgloseTop, type DesgloseItem } from '@/lib/mock';

const detalle = candidatos[0];

function CumpleIcon({ cumple }: { cumple: DesgloseItem['cumple'] }) {
  if (cumple === 'sí')
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-bg text-success-deep">
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  if (cumple === 'parcial')
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-warning-bg text-warning-deep">
        <span className="h-1.5 w-1.5 rounded-full bg-warning-deep" />
      </span>
    );
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-danger-bg text-danger-deep">
      <X className="h-3.5 w-3.5" />
    </span>
  );
}

export default function CandidatosPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Candidatos"
        subtitulo="Desarrollador Backend Sr. · Ranking por score explicable. La IA ordena; tú decides."
      />

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* Ranking */}
        <Panel className="h-max overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-[13px] font-semibold text-ink">Ranking ({candidatos.length})</span>
            <ChipIA>ordenado por IA</ChipIA>
          </div>
          <ul>
            {candidatos.map((c, i) => (
              <li
                key={c.id}
                className={`flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 transition last:border-0 ${
                  i === 0 ? 'bg-[#EEF0FF]/50' : 'hover:bg-muted'
                }`}
              >
                <span className="w-4 text-center text-[13px] font-semibold text-ink-faint">
                  {i + 1}
                </span>
                <ScoreRing score={c.score} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">{c.nombre}</p>
                  <p className="truncate text-xs text-ink-faint">{c.destacado}</p>
                </div>
                {c.bandera && <Flag className="h-4 w-4 shrink-0 text-warning-deep" />}
              </li>
            ))}
          </ul>
        </Panel>

        {/* Detalle */}
        <Panel className="flex flex-col gap-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-1.5 flex items-center gap-2">
                <Pill tone="brand">#1 en el ranking</Pill>
                <Pill>Nuevo</Pill>
              </div>
              <h2 className="text-[22px] font-bold text-ink">{detalle.nombre}</h2>
              <p className="mt-1 max-w-xl text-[13.5px] text-ink-muted">{detalle.resumen}</p>
            </div>
            <div className="shrink-0 text-center">
              <ScoreRing score={detalle.score} size={76} />
              <p className="mt-1 text-[10.5px] uppercase tracking-wide text-ink-faint">score</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm">
              <Doc className="h-4 w-4" />
              Ver CV
            </Button>
            <Button variant="secondary" size="sm">
              <Download className="h-4 w-4" />
              Descargar CV
            </Button>
          </div>

          <div className="space-y-3 rounded-xl border border-ai/30 bg-ai-bg/50 p-4">
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-ai-text">
              <Spark className="h-3.5 w-3.5 text-ai-deep" />
              Cómo llegó al score — desglose por criterio
            </div>
            <ul className="space-y-3">
              {desgloseTop.map((d) => (
                <li key={d.criterio} className="flex gap-3">
                  <CumpleIcon cumple={d.cumple} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-medium text-ink">{d.criterio}</span>
                      <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                        {d.peso}%
                      </span>
                    </div>
                    <div className="mb-1">
                      <Pill tone={d.obligatorio ? 'success' : 'brand'}>
                        {d.obligatorio ? 'Obligatoria' : 'Deseable'}
                      </Pill>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-muted">{d.evidencia}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border pt-4">
            <BarraDecision />
          </div>
        </Panel>
      </div>
    </div>
  );
}
