'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ProcessSummary } from '@talentia/shared';
import { api } from '@/lib/api';
import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { Button } from '@/components/ui/button';
import { Plus, Procesos as ProcesosIcon, ChevronRight } from '@/components/brand/icons';

export default function ProcesosPage() {
  const [procesos, setProcesos] = useState<ProcessSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listProcesses()
      .then(setProcesos)
      .catch((err) => setError(err instanceof Error ? err.message : 'No se pudieron cargar los procesos'));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Procesos de selección"
        subtitulo="Un proceso por tipo de puesto define el flujo de etapas. Las plazas se crean dentro de un proceso."
      >
        <Link href="/dashboard/procesos/definir">
          <Button>
            <Plus className="h-4 w-4" />
            Definir proceso
          </Button>
        </Link>
      </PageHeader>

      <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning-bg px-4 py-3 text-[13px] text-warning-deep">
        <span className="mt-0.5 font-semibold">Regla:</span>
        <p>
          Sin un proceso definido no puedes crear plazas. La rúbrica (qué se evalúa) se define en
          cada plaza — backend y devops piden distinto aunque compartan proceso.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger-deep">{error}</p>
      )}

      {!procesos && !error && <p className="text-sm text-ink-muted">Cargando procesos…</p>}

      {procesos && (
        <div className="grid gap-4 md:grid-cols-2">
          {procesos.map((pr) => (
            <Panel key={pr.id} className="flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[17px] font-semibold text-ink">{pr.name}</h3>
                  <p className="mt-0.5 text-[13px] text-ink-muted">{pr.category}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1ECFE] text-violet">
                  <ProcesosIcon className="h-5 w-5" />
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="violet">
                  {pr.stageCount} {pr.stageCount === 1 ? 'etapa' : 'etapas'}
                </Pill>
              </div>

              <div className="flex gap-2 border-t border-border pt-3">
                <Link href={`/dashboard/procesos/definir?id=${pr.id}`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    Ver proceso
                  </Button>
                </Link>
                <Link href="/dashboard/plazas/crear" className="flex-1">
                  <Button size="sm" className="w-full">
                    Crear plaza
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Panel>
          ))}

          <Link
            href="/dashboard/procesos/definir"
            className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface/50 p-5 text-center transition hover:border-brand/40 hover:bg-[#EEF0FF]/40"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF0FF] text-brand">
              <Plus className="h-5 w-5" />
            </span>
            <p className="text-[14px] font-medium text-ink">Definir nuevo proceso</p>
            <p className="max-w-[240px] text-xs text-ink-faint">
              Descríbelo en tus palabras y la IA propone sus etapas. Tú las apruebas y ajustas.
            </p>
          </Link>
        </div>
      )}
    </div>
  );
}
