'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { VacancyStatus, type VacancySummary } from '@talentia/shared';
import { api } from '@/lib/api';
import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { Button } from '@/components/ui/button';
import { MapPin, Plus, ChevronRight } from '@/components/brand/icons';

const estadoTone: Record<VacancyStatus, Parameters<typeof Pill>[0]['tone']> = {
  [VacancyStatus.OPEN]: 'success',
  [VacancyStatus.PAUSED]: 'warning',
  [VacancyStatus.DRAFT]: 'neutral',
  [VacancyStatus.CLOSED]: 'neutral',
};

const estadoLabel: Record<VacancyStatus, string> = {
  [VacancyStatus.OPEN]: 'Abierta',
  [VacancyStatus.PAUSED]: 'Pausada',
  [VacancyStatus.DRAFT]: 'Borrador',
  [VacancyStatus.CLOSED]: 'Cerrada',
};

export default function PlazasPage() {
  const [plazas, setPlazas] = useState<VacancySummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listVacancies()
      .then(setPlazas)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'No se pudieron cargar las plazas'),
      );
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader titulo="Plazas" subtitulo="Tus vacantes y las postulaciones que han llegado por el link.">
        <Link href="/dashboard/plazas/crear">
          <Button>
            <Plus className="h-4 w-4" />
            Nueva plaza
          </Button>
        </Link>
      </PageHeader>

      {error && (
        <p className="rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger-deep">{error}</p>
      )}

      {!plazas && !error && <p className="text-sm text-ink-muted">Cargando plazas…</p>}

      {plazas && plazas.length === 0 && (
        <Panel className="flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-[15px] font-medium text-ink">Aún no hay plazas</p>
          <p className="max-w-sm text-[13px] text-ink-muted">
            Las plazas se crean dentro de un proceso. Crea una para generar su link público de
            postulación.
          </p>
          <Link href="/dashboard/plazas/crear">
            <Button>
              <Plus className="h-4 w-4" />
              Crear la primera plaza
            </Button>
          </Link>
        </Panel>
      )}

      {plazas && plazas.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {plazas.map((p) => (
            <Panel key={p.id} className="flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Pill tone="violet">{p.processName}</Pill>
                    <Pill tone={estadoTone[p.status]}>{estadoLabel[p.status]}</Pill>
                  </div>
                  <h3 className="truncate text-[17px] font-semibold text-ink">{p.title}</h3>
                  {(p.location || p.employmentMode) && (
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" />
                      {[p.location, p.employmentMode].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Pill>
                  {p.applicationCount} postulaci{p.applicationCount === 1 ? 'ón' : 'ones'}
                </Pill>
                {p.status === VacancyStatus.OPEN && <Pill tone="success">Recibiendo CVs</Pill>}
              </div>

              <div className="flex gap-2">
                <Link href={`/dashboard/plazas/crear?id=${p.id}`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    Editar plaza
                  </Button>
                </Link>
                <Link href={`/dashboard/candidatos?plaza=${p.id}`} className="flex-1">
                  <Button size="sm" className="w-full">
                    Ver candidatos
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
