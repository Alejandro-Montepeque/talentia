'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ComparisonCandidate, DuplicatePair } from '@talentia/shared';
import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { NotaIA } from '@/components/brand/nota-ia';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/brand/avatar';
import { Flag, Check, X } from '@/components/brand/icons';
import { api } from '@/lib/api';
import { qk } from '@/lib/query-keys';

type Match = 'igual' | 'parcial' | 'distinto';

const matchTone: Record<Match, Parameters<typeof Pill>[0]['tone']> = {
  igual: 'success',
  parcial: 'warning',
  distinto: 'neutral',
};
const matchLabel: Record<Match, string> = { igual: 'Igual', parcial: 'Parcial', distinto: 'Distinto' };

const ESTADO: Record<string, string> = { NEW: 'Nuevo', APPROVED: 'Aprobado', REJECTED: 'Descartado' };

const norm = (s: string | null) =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const phoneKey = (s: string | null) => (s ? s.replace(/\D/g, '').slice(-8) : '');

/** Compara dos valores y da la señal de coincidencia (solo pista visual; la decisión es humana). */
function campo(label: string, a: string | null, b: string | null, match: Match, resaltado = false) {
  return { label, a: a ?? '—', b: b ?? '—', match, resaltado };
}

function filas(left: ComparisonCandidate, right: ComparisonCandidate) {
  const nombre: Match =
    norm(left.fullName) === norm(right.fullName)
      ? 'igual'
      : norm(left.fullName).split(' ')[0] === norm(right.fullName).split(' ')[0]
        ? 'parcial'
        : 'distinto';
  const correo: Match = norm(left.email) === norm(right.email) ? 'igual' : 'distinto';
  const tel: Match =
    left.phone && right.phone && phoneKey(left.phone) === phoneKey(right.phone) ? 'igual' : 'distinto';
  const salario: Match =
    left.salaryExpectation != null && left.salaryExpectation === right.salaryExpectation
      ? 'igual'
      : 'distinto';
  const money = (n: number | null) => (n == null ? null : `USD ${n.toLocaleString('en-US')}`);

  return [
    campo('Nombre', left.fullName, right.fullName, nombre, nombre !== 'distinto'),
    campo('Correo', left.email, right.email, correo, correo === 'igual'),
    campo('Teléfono', left.phone, right.phone, tel, tel === 'igual'),
    campo('Expectativa', money(left.salaryExpectation), money(right.salaryExpectation), salario),
    campo(
      'Score IA',
      left.score == null ? null : String(left.score),
      right.score == null ? null : String(right.score),
      'distinto',
    ),
    campo('Estado', ESTADO[left.status] ?? left.status, ESTADO[right.status] ?? right.status, 'distinto'),
  ];
}

function Cabecera({ c, letra }: { c: ComparisonCandidate; letra: string }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={c.fullName} />
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] uppercase tracking-wide text-ink-faint">Candidato {letra}</p>
        <p className="truncate text-[14px] font-semibold text-ink">{c.fullName}</p>
        <p className="truncate text-xs text-ink-faint">{c.cvFileName}</p>
      </div>
    </div>
  );
}

function ResolBadge({ resolution }: { resolution: DuplicatePair['resolution'] }) {
  if (resolution == null) return <Pill tone="warning">Pendiente</Pill>;
  if (resolution === 'CONFIRMED') return <Pill tone="neutral">Confirmado</Pill>;
  return <Pill tone="success">Descartado como falso</Pill>;
}

export default function DuplicadosPage() {
  const queryClient = useQueryClient();
  const [vacancyId, setVacancyId] = useState('');
  const [selFlag, setSelFlag] = useState<string | null>(null);

  const vacanciesQuery = useQuery({ queryKey: qk.vacancies, queryFn: api.listVacancies });
  const vacancies = useMemo(() => vacanciesQuery.data ?? [], [vacanciesQuery.data]);

  useEffect(() => {
    if (!vacancyId && vacancies.length) setVacancyId(vacancies[0].id);
  }, [vacancies, vacancyId]);

  const duplicatesQuery = useQuery({
    queryKey: qk.duplicates(vacancyId),
    queryFn: () => api.listDuplicates(vacancyId),
    enabled: !!vacancyId,
  });
  const pares = useMemo(() => duplicatesQuery.data?.pairs ?? [], [duplicatesQuery.data]);

  // Mantiene un par seleccionado válido (prefiere pendientes) al cambiar de plaza o resolver.
  useEffect(() => {
    if (pares.length && !pares.some((p) => p.flagId === selFlag)) {
      setSelFlag(pares.find((p) => p.resolution == null)?.flagId ?? pares[0].flagId);
    } else if (!pares.length && selFlag) {
      setSelFlag(null);
    }
  }, [pares, selFlag]);

  const par = pares.find((p) => p.flagId === selFlag) ?? null;

  const compareQuery = useQuery({
    queryKey: par ? qk.duplicateCompare(vacancyId, par.application.id, par.matched.id) : ['noop'],
    queryFn: () => api.compareDuplicates(vacancyId, par!.application.id, par!.matched.id),
    enabled: !!par,
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      flagId,
      resolution,
      rejectApplicationId,
    }: {
      flagId: string;
      resolution: 'CONFIRMED' | 'DISMISSED';
      rejectApplicationId?: string;
    }) => api.resolveDuplicate(vacancyId, flagId, { resolution, rejectApplicationId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.duplicates(vacancyId) });
      // Al descartar una postulación cambia el ranking: invalida su caché también.
      queryClient.invalidateQueries({ queryKey: qk.ranking(vacancyId) });
    },
  });

  function resolver(resolution: 'CONFIRMED' | 'DISMISSED', rejectApplicationId?: string) {
    if (!par) return;
    resolveMutation.mutate({ flagId: par.flagId, resolution, rejectApplicationId });
  }

  const error = vacanciesQuery.error ?? duplicatesQuery.error;
  const loading = vacanciesQuery.isPending || (!!vacancyId && duplicatesQuery.isPending);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Comparador de duplicados"
        subtitulo="CVs que las reglas marcaron como posible duplicado. La decisión final es tuya."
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
          {error instanceof Error ? error.message : 'No se pudieron cargar los duplicados'}
        </Panel>
      )}
      {loading && !error && <Panel className="p-6 text-[13.5px] text-ink-faint">Cargando…</Panel>}

      {!loading && !error && vacancies.length === 0 && (
        <Panel className="p-6 text-[13.5px] text-ink-muted">
          Aún no tienes plazas. Crea una y recibe CVs para detectar posibles duplicados.
        </Panel>
      )}

      {!loading && !error && vacancies.length > 0 && pares.length === 0 && (
        <Panel className="p-8 text-center text-[13.5px] text-ink-muted">
          <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-success-bg text-success-deep">
            <Check className="h-5 w-5" />
          </span>
          <p>
            Sin posibles duplicados en{' '}
            <span className="font-medium text-ink">{duplicatesQuery.data?.vacancyTitle}</span>. Las
            reglas comparan correo, teléfono y nombre de cada CV recibido.
          </p>
        </Panel>
      )}

      {!loading && !error && pares.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          {/* Lista de pares */}
          <Panel className="h-max overflow-hidden">
            <div className="border-b border-border px-4 py-3 text-[13px] font-semibold text-ink">
              Posibles duplicados ({pares.filter((p) => p.resolution == null).length} pendientes)
            </div>
            <ul>
              {pares.map((p) => (
                <li
                  key={p.flagId}
                  onClick={() => setSelFlag(p.flagId)}
                  className={`cursor-pointer border-b border-border px-4 py-3 transition last:border-0 ${
                    p.flagId === selFlag ? 'bg-[#EEF0FF]/50' : 'hover:bg-muted'
                  } ${p.resolution != null ? 'opacity-60' : ''}`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] font-medium text-ink">
                      {p.application.fullName}
                    </span>
                    <Pill tone={p.confidence >= 0.9 ? 'warning' : 'neutral'}>
                      {Math.round(p.confidence * 100)}%
                    </Pill>
                  </div>
                  <p className="truncate text-xs text-ink-faint">vs {p.matched.fullName}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <ResolBadge resolution={p.resolution} />
                    <span className="truncate text-[11px] text-ink-faint">{p.evidence}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Comparador */}
          <div className="space-y-4">
            {par && (
              <div className="flex items-center gap-3 rounded-2xl border border-warning/40 bg-warning-bg px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning/20 text-warning-deep">
                  <Flag className="h-4 w-4" />
                </span>
                <div className="flex-1">
                  <p className="text-[14px] font-semibold text-warning-deep">
                    Posible duplicado — {Math.round(par.confidence * 100)}%
                  </p>
                  <p className="text-[13px] text-warning-deep/80">{par.evidence}.</p>
                </div>
                <Pill tone="warning">Capa 1 · reglas</Pill>
              </div>
            )}

            {compareQuery.isPending && par && (
              <Panel className="p-6 text-[13.5px] text-ink-faint">Cargando comparación…</Panel>
            )}
            {compareQuery.error && (
              <Panel className="p-6 text-[13.5px] text-danger-deep">
                {compareQuery.error instanceof Error ? compareQuery.error.message : 'Error'}
              </Panel>
            )}

            {compareQuery.data && par && (
              <>
                <Panel className="overflow-hidden">
                  <div className="grid grid-cols-2 gap-px bg-border">
                    <div className="bg-surface p-4">
                      <Cabecera c={compareQuery.data.left} letra="A" />
                    </div>
                    <div className="bg-surface p-4">
                      <Cabecera c={compareQuery.data.right} letra="B" />
                    </div>
                  </div>
                  <div className="divide-y divide-border border-t border-border">
                    {filas(compareQuery.data.left, compareQuery.data.right).map((c) => (
                      <div
                        key={c.label}
                        className={`grid grid-cols-[120px_1fr_1fr] items-center gap-3 px-4 py-3 text-[13px] ${
                          c.resaltado ? 'bg-ai-bg/50' : ''
                        }`}
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-ink-faint">{c.label}</span>
                          <Pill tone={matchTone[c.match]} className="w-max">
                            {matchLabel[c.match]}
                          </Pill>
                        </div>
                        <span className="truncate text-ink">{c.a}</span>
                        <span className="truncate text-ink">{c.b}</span>
                      </div>
                    ))}
                  </div>
                </Panel>

                <NotaIA titulo="Por qué se marcó">
                  Coinciden: {par.evidence.toLowerCase()}. Es una señal por reglas, no una certeza —{' '}
                  <strong className="text-ink">confírmalo tú</strong>. Marcar un duplicado no borra
                  nada; si descartas, solo cambias el estado de esa postulación.
                </NotaIA>

                {par.resolution != null ? (
                  <Panel className="flex items-center gap-2 p-5 text-[13px] text-ink-muted">
                    <ResolBadge resolution={par.resolution} />
                    Ya resolviste este par. Elige otro de la lista para revisar.
                  </Panel>
                ) : (
                  <Panel className="flex flex-col gap-3 p-5">
                    <p className="text-xs text-ink-faint">
                      ¿Es la misma persona? Si sí, elige a quién descartar (nada se borra).
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={resolveMutation.isPending}
                        onClick={() => resolver('CONFIRMED', compareQuery.data.left.id)}
                      >
                        <X className="h-4 w-4" />
                        Descartar A — {compareQuery.data.left.fullName}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={resolveMutation.isPending}
                        onClick={() => resolver('CONFIRMED', compareQuery.data.right.id)}
                      >
                        <X className="h-4 w-4" />
                        Descartar B — {compareQuery.data.right.fullName}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={resolveMutation.isPending}
                        onClick={() => resolver('DISMISSED')}
                      >
                        <Check className="h-4 w-4" />
                        Son distintas
                      </Button>
                    </div>
                  </Panel>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
