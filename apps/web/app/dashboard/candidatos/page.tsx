'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CriterionMet, RankingCandidate, RankingResponse } from '@talentia/shared';
import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { ChipIA } from '@/components/brand/chip-ia';
import { ScoreRing } from '@/components/brand/score-ring';
import { BarraDecision } from '@/components/brand/barra-decision';
import { Button } from '@/components/ui/button';
import { Download, Doc, Flag, Check, X, Spark } from '@/components/brand/icons';
import { api } from '@/lib/api';
import { qk } from '@/lib/query-keys';

function CumpleIcon({ met }: { met: CriterionMet }) {
  if (met === 'CUMPLE')
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-bg text-success-deep">
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  if (met === 'PARCIAL')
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

/** Pequeño anillo o, si aún no hay score, un marcador neutro de "analizando". */
function Score({ score, size }: { score: number | null; size: number }) {
  if (score == null)
    return (
      <span
        className="flex items-center justify-center rounded-full border border-dashed border-border text-[11px] text-ink-faint"
        style={{ width: size, height: size }}
      >
        …
      </span>
    );
  return <ScoreRing score={score} size={size} />;
}

/** Línea corta para el ranking: cuántas obligatorias cumple (o estado del análisis). */
function destacado(c: RankingCandidate): string {
  if (c.score == null) return 'Analizando con IA…';
  const req = c.breakdown.filter((b) => b.kind === 'REQUIRED');
  const cumplidas = req.filter((b) => b.met === 'CUMPLE').length;
  if (req.length > 0) return `Cumple ${cumplidas}/${req.length} obligatorias`;
  return 'Puntuado por IA';
}

const ESTADO_PILL: Record<string, string> = {
  NEW: 'Nuevo',
  APPROVED: 'Aprobado',
  REJECTED: 'Descartado',
};

export default function CandidatosPage() {
  const queryClient = useQueryClient();
  const [vacancyId, setVacancyId] = useState('');
  const [selId, setSelId] = useState<string | null>(null);

  const vacanciesQuery = useQuery({ queryKey: qk.vacancies, queryFn: api.listVacancies });
  const vacancies = useMemo(() => vacanciesQuery.data ?? [], [vacanciesQuery.data]);

  // Selección inicial de plaza.
  useEffect(() => {
    if (!vacancyId && vacancies.length) setVacancyId(vacancies[0].id);
  }, [vacancies, vacancyId]);

  // Ranking de la plaza. Mientras haya candidatos sin score, sondea solo cada 5s (análisis async).
  const rankingQuery = useQuery({
    queryKey: qk.ranking(vacancyId),
    queryFn: () => api.getRanking(vacancyId),
    enabled: !!vacancyId,
    refetchInterval: (query) => {
      const r = query.state.data;
      return r && r.candidates.some((c) => c.score == null) ? 5000 : false;
    },
  });
  const ranking = rankingQuery.data ?? null;
  const candidatos = useMemo(() => ranking?.candidates ?? [], [ranking]);

  // Mantiene una selección válida cuando cambia el ranking o la plaza.
  useEffect(() => {
    if (candidatos.length && !candidatos.some((c) => c.id === selId)) {
      setSelId(candidatos[0].id);
    } else if (!candidatos.length && selId) {
      setSelId(null);
    }
  }, [candidatos, selId]);

  const seleccionado = candidatos.find((c) => c.id === selId) ?? null;
  const posicion = candidatos.findIndex((c) => c.id === selId);

  // Decidir: optimista (se ve al instante) y luego revalida contra el server.
  const decideMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      api.decideApplication(vacancyId, id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: qk.ranking(vacancyId) });
      const prev = queryClient.getQueryData<RankingResponse>(qk.ranking(vacancyId));
      if (prev) {
        queryClient.setQueryData<RankingResponse>(qk.ranking(vacancyId), {
          ...prev,
          candidates: prev.candidates.map((c) => (c.id === id ? { ...c, status } : c)),
        });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(qk.ranking(vacancyId), ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.ranking(vacancyId) }),
  });

  // Re-encolar análisis: tras lanzarlo, el refetchInterval del ranking sondea hasta que aparezca el score.
  const reanalyzeMutation = useMutation({
    mutationFn: (id: string) => api.reanalyzeApplication(vacancyId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.ranking(vacancyId) }),
  });

  function decidir(decision: 'APPROVED' | 'REJECTED') {
    if (!seleccionado || !vacancyId) return;
    decideMutation.mutate({ id: seleccionado.id, status: decision });
  }

  const reanalizando =
    reanalyzeMutation.isPending && reanalyzeMutation.variables === seleccionado?.id;

  const error = vacanciesQuery.error ?? rankingQuery.error;
  const loading = vacanciesQuery.isPending || (!!vacancyId && rankingQuery.isPending);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Candidatos"
        subtitulo="Ranking por score explicable. La IA ordena; tú decides."
      />

      {vacancies.length > 1 && (
        <div className="flex items-center gap-2">
          <label className="text-[13px] text-ink-muted">Plaza:</label>
          <select
            value={vacancyId}
            onChange={(e) => setVacancyId(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-[13.5px] text-ink"
          >
            {vacancies.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <Panel className="p-6 text-[13.5px] text-danger-deep">
          No se pudo cargar el ranking: {error instanceof Error ? error.message : 'error'}
        </Panel>
      )}

      {loading && !error && <Panel className="p-6 text-[13.5px] text-ink-faint">Cargando…</Panel>}

      {!loading && !error && vacancies.length === 0 && (
        <Panel className="p-6 text-[13.5px] text-ink-muted">
          Aún no tienes plazas. Crea una plaza y comparte su link público para recibir CVs.
        </Panel>
      )}

      {!loading && !error && vacancies.length > 0 && candidatos.length === 0 && (
        <Panel className="p-6 text-[13.5px] text-ink-muted">
          Aún no hay postulaciones para <span className="font-medium text-ink">{ranking?.vacancyTitle}</span>.
          Comparte el link público de la plaza para empezar a recibir CVs.
        </Panel>
      )}

      {!loading && !error && candidatos.length > 0 && (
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
                  onClick={() => setSelId(c.id)}
                  className={`flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 transition last:border-0 ${
                    c.id === selId ? 'bg-[#EEF0FF]/50' : 'hover:bg-muted'
                  }`}
                >
                  <span className="w-4 text-center text-[13px] font-semibold text-ink-faint">{i + 1}</span>
                  <Score score={c.score} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-ink">{c.fullName}</p>
                    <p className="truncate text-xs text-ink-faint">{destacado(c)}</p>
                  </div>
                  {c.duplicateCount > 0 && <Flag className="h-4 w-4 shrink-0 text-warning-deep" />}
                </li>
              ))}
            </ul>
          </Panel>

          {/* Detalle */}
          {seleccionado && (
            <Panel className="flex flex-col gap-5 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <Pill tone="brand">#{posicion + 1} en el ranking</Pill>
                    <Pill>{ESTADO_PILL[seleccionado.status] ?? seleccionado.status}</Pill>
                    {seleccionado.duplicateCount > 0 && (
                      <Pill tone="warning">
                        {seleccionado.duplicateCount} posible{seleccionado.duplicateCount > 1 ? 's' : ''} duplicado
                        {seleccionado.duplicateCount > 1 ? 's' : ''}
                      </Pill>
                    )}
                  </div>
                  <h2 className="text-[22px] font-bold text-ink">{seleccionado.fullName}</h2>
                  <p className="mt-1 max-w-xl text-[13.5px] text-ink-muted">
                    {seleccionado.justification ?? 'El análisis de IA aún se está procesando para este CV.'}
                  </p>
                </div>
                <div className="shrink-0 text-center">
                  <Score score={seleccionado.score} size={76} />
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
                <span className="self-center text-xs text-ink-faint">{seleccionado.cvFileName}</span>
              </div>

              {seleccionado.breakdown.length > 0 ? (
                <div className="space-y-3 rounded-xl border border-ai/30 bg-ai-bg/50 p-4">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-ai-text">
                    <Spark className="h-3.5 w-3.5 text-ai-deep" />
                    Cómo llegó al score — desglose por criterio
                  </div>
                  <ul className="space-y-3">
                    {seleccionado.breakdown.map((d) => (
                      <li key={d.criterion} className="flex gap-3">
                        <CumpleIcon met={d.met} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13.5px] font-medium text-ink">{d.criterion}</span>
                            <span className="shrink-0 text-xs tabular-nums text-ink-faint">{d.weight}%</span>
                          </div>
                          <div className="mb-1">
                            <Pill tone={d.kind === 'REQUIRED' ? 'success' : 'brand'}>
                              {d.kind === 'REQUIRED' ? 'Obligatoria' : 'Deseable'}
                            </Pill>
                          </div>
                          {d.evidence && (
                            <p className="text-xs leading-relaxed text-ink-muted">{d.evidence}</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-muted/40 p-4 text-[13px] text-ink-faint">
                  <span className="flex-1 min-w-[12rem]">
                    {reanalizando
                      ? 'Re-analizando con IA… esto puede tardar hasta un minuto.'
                      : 'Este CV no tiene score. Pudo fallar el análisis o perderse en un reinicio. Vuelve a lanzarlo:'}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => reanalyzeMutation.mutate(seleccionado.id)}
                    disabled={reanalizando}
                  >
                    <Spark className="h-4 w-4" />
                    {reanalizando ? 'Re-analizando…' : 'Re-analizar'}
                  </Button>
                </div>
              )}

              <div className="border-t border-border pt-4">
                <BarraDecision estado={seleccionado.status} onDecidir={decidir} />
              </div>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}
