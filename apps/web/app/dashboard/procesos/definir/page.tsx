'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import {
  createProcessSchema,
  proposeStagesSchema,
  updateProcessSchema,
  type ProcessStageInput,
} from '@talentia/shared';
import { api } from '@/lib/api';
import { validateForm, type FieldErrors } from '@/lib/validate';
import { Panel, Paso } from '@/components/brand/panel';
import { ChipIA } from '@/components/brand/chip-ia';
import { NotaIA } from '@/components/brand/nota-ia';
import { Button } from '@/components/ui/button';
import { Spark, Plus, ChevronRight, X } from '@/components/brand/icons';

function DefinirProcesoInner() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const editando = Boolean(id);

  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [etapas, setEtapas] = useState<ProcessStageInput[]>([]);
  const [proponiendo, setProponiendo] = useState(false);
  const [propuesta, setPropuesta] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);

  // Modo edición: carga el proceso existente.
  useEffect(() => {
    if (!id) return;
    api
      .getProcess(id)
      .then((p) => {
        setNombre(p.name);
        setCategoria(p.category);
        setDescripcion(p.description);
        setEtapas(p.stages.map((s) => ({ name: s.name, note: s.note })));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'No se pudo cargar el proceso'));
  }, [id]);

  async function proponer() {
    const parsed = validateForm(proposeStagesSchema, { description: descripcion });
    if (!parsed.ok) {
      setFieldErrors((f) => ({ ...f, description: parsed.errors.description }));
      return;
    }
    setError(null);
    setFieldErrors((f) => ({ ...f, description: '' }));
    setProponiendo(true);
    try {
      const res = await api.proposeStages(parsed.data.description);
      setEtapas(res.stages);
      setPropuesta(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La IA no pudo proponer etapas');
    } finally {
      setProponiendo(false);
    }
  }

  function setEtapa(i: number, patch: Partial<ProcessStageInput>) {
    setEtapas((prev) => prev.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  }
  function quitarEtapa(i: number) {
    setEtapas((prev) => prev.filter((_, j) => j !== i));
  }
  function agregarEtapa() {
    setEtapas((prev) => [...prev, { name: '', note: '' }]);
  }

  async function guardar() {
    setError(null);
    // Quita las etapas en blanco antes de validar el flujo.
    const stages = etapas.filter((e) => e.name.trim().length > 0);
    const input = { name: nombre, category: categoria, description: descripcion, stages };

    // Mismos esquemas zod que valida el backend (una sola fuente de verdad).
    try {
      if (editando && id) {
        const parsed = validateForm(updateProcessSchema, input);
        if (!parsed.ok) return setFieldErrors(parsed.errors);
        setFieldErrors({});
        setGuardando(true);
        await api.updateProcess(id, parsed.data);
      } else {
        const parsed = validateForm(createProcessSchema, input);
        if (!parsed.ok) return setFieldErrors(parsed.errors);
        setFieldErrors({});
        setGuardando(true);
        await api.createProcess(parsed.data);
      }
      router.push('/dashboard/procesos');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el proceso');
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-[13px] text-ink-faint">
        <Link href="/dashboard/procesos" className="hover:text-ink">
          Procesos
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink-soft">{editando ? nombre || 'Proceso' : 'Nuevo proceso'}</span>
      </nav>

      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-ink">
          {editando ? 'Editar proceso' : 'Definir proceso'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Descríbelo en tus palabras; la IA lo convierte en etapas. La rúbrica se define después, en
          cada plaza.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger-deep">{error}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        {/* Izquierda: definición */}
        <div className="space-y-6">
          <Panel className="space-y-4 p-5">
            <Paso n={1}>Datos del proceso</Paso>
            <div>
              <label className="lbl">Nombre del proceso</label>
              <input
                className="fld"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="p. ej. Desarrollo"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.name}</p>
              )}
            </div>
            <div>
              <label className="lbl">Categoría</label>
              <input
                className="fld"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="p. ej. Tecnología"
              />
              {fieldErrors.category && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.category}</p>
              )}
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
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Recibimos CVs por el link, filtramos con el score de la IA, los que pasan hacen una prueba técnica, luego una entrevista con el líder técnico del área y al final se hace la oferta."
            />
            {fieldErrors.description && (
              <p className="text-xs text-danger-deep">{fieldErrors.description}</p>
            )}
            <Button variant="secondary" className="w-full" onClick={proponer} disabled={proponiendo}>
              <Spark className="h-4 w-4 text-ai-deep" />
              {proponiendo ? 'Proponiendo…' : 'Proponer etapas con IA'}
            </Button>
          </Panel>
        </div>

        {/* Derecha: etapas editables */}
        <Panel className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <Paso n={3}>Etapas del flujo</Paso>
            {propuesta && <ChipIA>Propuesta por IA</ChipIA>}
          </div>

          {propuesta && (
            <NotaIA>
              Propuse estas {etapas.length} etapas desde tu descripción. La rúbrica (qué se evalúa)
              se define en cada plaza — backend y devops piden distinto. Puedes editar o quitar
              etapas.
            </NotaIA>
          )}

          {etapas.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-surface/50 px-4 py-6 text-center text-[13px] text-ink-faint">
              Aún no hay etapas. Describe el proceso y deja que la IA las proponga, o agrégalas a
              mano.
            </p>
          ) : (
            <div className="space-y-2.5">
              {etapas.map((e, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-border bg-surface px-3.5 py-3"
                >
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[13px] font-semibold text-brand-strong">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      className="fld"
                      value={e.name}
                      onChange={(ev) => setEtapa(i, { name: ev.target.value })}
                      placeholder="Nombre de la etapa"
                    />
                    <input
                      className="fld text-xs"
                      value={e.note ?? ''}
                      onChange={(ev) => setEtapa(i, { note: ev.target.value })}
                      placeholder="Nota (opcional)"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => quitarEtapa(i)}
                    aria-label="Quitar etapa"
                    className="mt-1 shrink-0 rounded-lg p-1.5 text-ink-faint transition hover:bg-danger-bg hover:text-danger-deep"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {fieldErrors.stages && (
            <p className="text-xs text-danger-deep">{fieldErrors.stages}</p>
          )}

          <button
            type="button"
            onClick={agregarEtapa}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2.5 text-[13px] font-medium text-ink-muted transition hover:border-brand/40 hover:text-brand"
          >
            <Plus className="h-4 w-4" />
            Agregar etapa
          </button>

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Link href="/dashboard/procesos" className="flex-1">
              <Button variant="outline" className="w-full">
                Cancelar
              </Button>
            </Link>
            <Button className="flex-1" onClick={guardar} disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar proceso'}
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export default function DefinirProcesoPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Cargando…</p>}>
      <DefinirProcesoInner />
    </Suspense>
  );
}
