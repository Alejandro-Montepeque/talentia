'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import {
  RubricKind,
  VacancyStatus,
  createVacancySchema,
  updateVacancySchema,
  type ProcessSummary,
  type RubricCriterionInput,
} from '@talentia/shared';
import { api } from '@/lib/api';
import { validateForm, type FieldErrors } from '@/lib/validate';
import { Panel, Paso } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { Button } from '@/components/ui/button';
import { ChevronRight, Plus, X } from '@/components/brand/icons';

type Criterio = RubricCriterionInput;

function numOrNull(v: string): number | null {
  const t = v.trim();
  if (t === '') return null;
  const n = Number(t.replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

function CrearPlazaInner() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const procesoPre = params.get('proceso');
  const editando = Boolean(id);

  const [procesos, setProcesos] = useState<ProcessSummary[]>([]);
  const [processId, setProcessId] = useState(procesoPre ?? '');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [openings, setOpenings] = useState('1');
  const [description, setDescription] = useState('');
  const [criteria, setCriteria] = useState<Criterio[]>([
    { kind: RubricKind.REQUIRED, label: '', weight: 20 },
  ]);
  const [slug, setSlug] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);

  // Catálogo de procesos (la plaza debe colgar de uno).
  useEffect(() => {
    api
      .listProcesses()
      .then((ps) => {
        setProcesos(ps);
        if (!editando && !procesoPre && ps[0]) setProcessId(ps[0].id);
      })
      .catch(() => setError('No se pudieron cargar los procesos'));
  }, [editando, procesoPre]);

  // Modo edición: carga la plaza existente.
  useEffect(() => {
    if (!id) return;
    api
      .getVacancy(id)
      .then((v) => {
        setProcessId(v.processId);
        setTitle(v.title);
        setLocation(v.location ?? '');
        setMode(v.employmentMode ?? '');
        setSalaryMin(v.salaryMin == null ? '' : String(v.salaryMin));
        setSalaryMax(v.salaryMax == null ? '' : String(v.salaryMax));
        setOpenings(String(v.openings));
        setDescription(v.description);
        setCriteria(v.criteria.map((c) => ({ kind: c.kind, label: c.label, weight: c.weight })));
        setSlug(v.publicSlug);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'No se pudo cargar la plaza'));
  }, [id]);

  const total = useMemo(() => criteria.reduce((s, c) => s + (c.weight || 0), 0), [criteria]);
  const obligatorias = criteria.filter((c) => c.kind === RubricKind.REQUIRED);
  const deseables = criteria.filter((c) => c.kind === RubricKind.DESIRED);

  const publicUrl =
    slug && typeof window !== 'undefined' ? `${window.location.origin}/postular/${slug}` : null;

  function setCrit(idx: number, patch: Partial<Criterio>) {
    setCriteria((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  }
  function quitarCrit(idx: number) {
    setCriteria((prev) => prev.filter((_, i) => i !== idx));
  }
  function agregarCrit(kind: RubricKind) {
    setCriteria((prev) => [...prev, { kind, label: '', weight: 10 }]);
  }

  async function guardar(status: VacancyStatus) {
    setError(null);
    const limpios = criteria.filter((c) => c.label.trim().length > 0);
    const base = {
      processId,
      title,
      location: location.trim() || null,
      employmentMode: mode.trim() || null,
      salaryMin: numOrNull(salaryMin),
      salaryMax: numOrNull(salaryMax),
      openings: Number(openings) || 1,
      description,
      status,
      criteria: limpios,
    };

    try {
      if (editando && id) {
        const parsed = validateForm(updateVacancySchema, base);
        if (!parsed.ok) return setFieldErrors(parsed.errors);
        setFieldErrors({});
        setGuardando(true);
        await api.updateVacancy(id, parsed.data);
      } else {
        const parsed = validateForm(createVacancySchema, base);
        if (!parsed.ok) return setFieldErrors(parsed.errors);
        setFieldErrors({});
        setGuardando(true);
        await api.createVacancy(parsed.data);
      }
      router.push('/dashboard/plazas');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la plaza');
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-[13px] text-ink-faint">
        <Link href="/dashboard/plazas" className="hover:text-ink">
          Plazas
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink-soft">{editando ? title || 'Plaza' : 'Nueva plaza'}</span>
      </nav>

      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-ink">
          {editando ? 'Editar plaza' : 'Crear plaza'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          La plaza pertenece a un proceso y sigue su flujo de etapas. La rúbrica se define aquí.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger-deep">{error}</p>
      )}

      {procesos.length === 0 && !editando && (
        <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning-bg px-4 py-3 text-[13px] text-warning-deep">
          <span className="mt-0.5 font-semibold">Regla:</span>
          <p>
            Sin un proceso definido no puedes crear plazas.{' '}
            <Link href="/dashboard/procesos/definir" className="underline">
              Define un proceso
            </Link>{' '}
            primero.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        {/* Izquierda: datos de la plaza */}
        <div className="space-y-6">
          <Panel className="space-y-4 p-5">
            <Paso n={1}>Proceso</Paso>
            <div>
              <label className="lbl">Proceso al que pertenece</label>
              <select
                className="fld"
                value={processId}
                onChange={(e) => setProcessId(e.target.value)}
                disabled={editando}
              >
                <option value="" disabled>
                  Elige un proceso…
                </option>
                {procesos.map((pr) => (
                  <option key={pr.id} value={pr.id}>
                    {pr.name} · {pr.category}
                  </option>
                ))}
              </select>
              {fieldErrors.processId && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.processId}</p>
              )}
            </div>
          </Panel>

          <Panel className="space-y-4 p-5">
            <Paso n={2}>Datos de la plaza</Paso>
            <div>
              <label className="lbl">Título del puesto</label>
              <input
                className="fld"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="p. ej. Desarrollador Backend Sr."
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.title}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="lbl">Ubicación</label>
                <input
                  className="fld"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Salvador"
                />
              </div>
              <div>
                <label className="lbl">Modalidad</label>
                <input
                  className="fld"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  placeholder="Híbrido"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="lbl">Salario mín. (USD)</label>
                <input
                  className="fld"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  placeholder="2200"
                />
              </div>
              <div>
                <label className="lbl">Salario máx. (USD)</label>
                <input
                  className="fld"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                  placeholder="2800"
                />
                {fieldErrors.salaryMax && (
                  <p className="mt-1 text-xs text-danger-deep">{fieldErrors.salaryMax}</p>
                )}
              </div>
              <div>
                <label className="lbl">Vacantes</label>
                <input
                  className="fld"
                  type="number"
                  min={1}
                  value={openings}
                  onChange={(e) => setOpenings(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="lbl">Descripción</label>
              <textarea
                className="fld min-h-[110px] resize-y leading-relaxed"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Buscamos una persona con experiencia en Node.js y TypeScript, sólida en PostgreSQL y APIs REST."
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.description}</p>
              )}
            </div>
          </Panel>

          <Panel className="space-y-2 p-5">
            <label className="lbl">Link público de postulación</label>
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-muted px-3.5 py-2.5 text-[13px] text-ink-muted">
              {publicUrl ? (
                <>
                  <span className="truncate">{publicUrl}</span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(publicUrl)}
                    className="ml-auto shrink-0 rounded-lg bg-surface px-2.5 py-1 text-[12px] font-medium text-brand-strong transition hover:bg-[#EEF0FF]"
                  >
                    Copiar
                  </button>
                </>
              ) : (
                <>
                  <span className="truncate">Se genera al guardar la plaza</span>
                  <Pill tone="neutral" className="ml-auto">
                    Pendiente
                  </Pill>
                </>
              )}
            </div>
          </Panel>
        </div>

        {/* Derecha: rúbrica */}
        <Panel className="flex flex-col gap-4 p-5">
          <Paso n={3}>Rúbrica</Paso>
          <p className="text-[13px] text-ink-muted">
            Propia de esta plaza. Define qué se evalúa y con qué peso; el score de cada CV corre
            contra esta rúbrica.
          </p>
          {fieldErrors.criteria && (
            <p className="text-xs text-danger-deep">{fieldErrors.criteria}</p>
          )}

          <RubricaGrupo
            titulo="Obligatorias"
            tone="success"
            items={obligatorias}
            all={criteria}
            onChange={setCrit}
            onRemove={quitarCrit}
          />
          <button
            type="button"
            onClick={() => agregarCrit(RubricKind.REQUIRED)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-[13px] font-medium text-ink-muted transition hover:border-success/50 hover:text-success-deep"
          >
            <Plus className="h-4 w-4" />
            Agregar obligatoria
          </button>

          <RubricaGrupo
            titulo="Deseables"
            tone="brand"
            items={deseables}
            all={criteria}
            onChange={setCrit}
            onRemove={quitarCrit}
            className="border-t border-border pt-3"
          />
          <button
            type="button"
            onClick={() => agregarCrit(RubricKind.DESIRED)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-[13px] font-medium text-ink-muted transition hover:border-brand/40 hover:text-brand"
          >
            <Plus className="h-4 w-4" />
            Agregar deseable
          </button>

          <div className="flex items-center justify-between rounded-xl bg-muted px-3.5 py-2.5 text-[13px]">
            <span className="text-ink-muted">Peso total</span>
            <span
              className={
                total === 100 ? 'font-semibold text-success-deep' : 'font-semibold text-warning-deep'
              }
            >
              {total}%
            </span>
          </div>

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button
              variant="outline"
              className="flex-1"
              disabled={guardando}
              onClick={() => guardar(VacancyStatus.DRAFT)}
            >
              Guardar borrador
            </Button>
            <Button
              className="flex-1"
              disabled={guardando}
              onClick={() => guardar(VacancyStatus.OPEN)}
            >
              {guardando ? 'Guardando…' : 'Publicar plaza'}
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function RubricaGrupo({
  titulo,
  tone,
  items,
  all,
  onChange,
  onRemove,
  className = '',
}: {
  titulo: string;
  tone: 'success' | 'brand';
  items: RubricCriterionInput[];
  all: RubricCriterionInput[];
  onChange: (idx: number, patch: Partial<RubricCriterionInput>) => void;
  onRemove: (idx: number) => void;
  className?: string;
}) {
  const dot = tone === 'success' ? 'bg-success' : 'bg-brand';
  const text = tone === 'success' ? 'text-success-deep' : 'text-brand-strong';
  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className={`flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide ${text}`}>
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {titulo}
      </div>
      {items.length === 0 && (
        <p className="text-[12.5px] text-ink-faint">Sin criterios en este grupo.</p>
      )}
      {items.map((c) => {
        const idx = all.indexOf(c);
        return (
          <div key={idx} className="flex items-center gap-2">
            <input
              className="fld flex-1"
              value={c.label}
              onChange={(e) => onChange(idx, { label: e.target.value })}
              placeholder="p. ej. Node.js + TypeScript (3+ años)"
            />
            <input
              className="fld w-16 text-center"
              type="number"
              min={1}
              max={100}
              value={c.weight}
              onChange={(e) => onChange(idx, { weight: Number(e.target.value) || 0 })}
            />
            <button
              type="button"
              onClick={() => onRemove(idx)}
              aria-label="Quitar criterio"
              className="shrink-0 rounded-lg p-1.5 text-ink-faint transition hover:bg-danger-bg hover:text-danger-deep"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function CrearPlazaPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Cargando…</p>}>
      <CrearPlazaInner />
    </Suspense>
  );
}
