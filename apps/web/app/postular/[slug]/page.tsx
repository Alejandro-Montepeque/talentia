'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  createApplicationSchema,
  type PublicVacancyResponse,
} from '@talentia/shared';
import { api } from '@/lib/api';
import { validateForm, type FieldErrors } from '@/lib/validate';
import { Panel } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { Button } from '@/components/ui/button';
import { Logo, MapPin, Money, Upload, Candidatos } from '@/components/brand/icons';

function salarioTexto(min: number | null, max: number | null): string | null {
  const f = (n: number) => n.toLocaleString('en-US');
  if (min != null && max != null) return `USD ${f(min)} – ${f(max)} / mes`;
  if (min != null) return `Desde USD ${f(min)} / mes`;
  if (max != null) return `Hasta USD ${f(max)} / mes`;
  return null;
}

export default function PostularPage() {
  const { slug } = useParams<{ slug: string }>();
  const [plaza, setPlaza] = useState<PublicVacancyResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [salary, setSalary] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api
      .publicGetVacancy(slug)
      .then(setPlaza)
      .catch((err) =>
        setLoadError(err instanceof Error ? err.message : 'Esta plaza no está disponible'),
      );
  }, [slug]);

  async function enviar() {
    setError(null);
    const parsed = validateForm(createApplicationSchema, {
      fullName,
      email,
      phone,
      salaryExpectation: salary,
    });
    if (!parsed.ok) return setFieldErrors(parsed.errors);
    if (!file) return setFieldErrors({ cv: 'Adjunta tu CV en PDF' });
    if (file.type !== 'application/pdf') return setFieldErrors({ cv: 'El CV debe ser un PDF' });
    setFieldErrors({});

    const form = new FormData();
    form.append('fullName', parsed.data.fullName);
    form.append('email', parsed.data.email);
    if (phone.trim()) form.append('phone', phone.trim());
    if (salary.trim()) form.append('salaryExpectation', salary.trim());
    form.append('cv', file);

    setEnviando(true);
    try {
      await api.publicApply(slug, form);
      setEnviado(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar tu postulación');
      setEnviando(false);
    }
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-5">
        <Panel className="max-w-sm p-8 text-center">
          <h1 className="text-[18px] font-semibold text-ink">Plaza no disponible</h1>
          <p className="mt-2 text-[13.5px] text-ink-muted">{loadError}</p>
        </Panel>
      </div>
    );
  }

  if (!plaza) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <p className="text-sm text-ink-muted">Cargando plaza…</p>
      </div>
    );
  }

  const salario = salarioTexto(plaza.salaryMin, plaza.salaryMax);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-2.5 px-5 py-3.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">
            {plaza.companyName.slice(0, 1)}
          </span>
          <span className="text-[14px] font-semibold text-ink">{plaza.companyName}</span>
          <span className="ml-auto flex items-center gap-1.5 text-[12px] text-ink-faint">
            vía <Logo className="h-4 w-4" /> Talentia
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-5 py-8">
        <Panel className="p-6">
          <Pill tone="violet">Proceso: {plaza.processName}</Pill>
          <h1 className="mt-2 text-[24px] font-bold tracking-tight text-ink">{plaza.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-[13px] text-ink-muted">
            {(plaza.location || plaza.employmentMode) && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1">
                <MapPin className="h-3.5 w-3.5" />
                {[plaza.location, plaza.employmentMode].filter(Boolean).join(' · ')}
              </span>
            )}
            {salario && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1">
                <Money className="h-3.5 w-3.5" />
                {salario}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1">
              <Candidatos className="h-3.5 w-3.5" />
              {plaza.openings} vacante{plaza.openings > 1 ? 's' : ''}
            </span>
          </div>
          <p className="mt-4 whitespace-pre-line text-[14px] leading-relaxed text-ink-soft">
            {plaza.description}
          </p>
        </Panel>

        {enviado ? (
          <Panel className="space-y-2 p-8 text-center">
            <h2 className="text-[18px] font-semibold text-ink">¡Postulación enviada!</h2>
            <p className="text-[13.5px] text-ink-muted">
              {plaza.companyName} recibió tu CV para {plaza.title}. Si tu perfil avanza, te
              contactarán por los datos que dejaste.
            </p>
          </Panel>
        ) : (
          <Panel className="space-y-4 p-6">
            <h2 className="text-[17px] font-semibold text-ink">Postúlate</h2>

            {error && (
              <p className="rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger-deep">{error}</p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="lbl">Nombre completo</label>
                <input
                  className="fld"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu nombre y apellido"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-danger-deep">{fieldErrors.fullName}</p>
                )}
              </div>
              <div>
                <label className="lbl">Correo</label>
                <input
                  className="fld"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-danger-deep">{fieldErrors.email}</p>
                )}
              </div>
              <div>
                <label className="lbl">Teléfono</label>
                <input
                  className="fld"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+503 0000 0000"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="lbl">Expectativa salarial (USD / mes)</label>
                <input
                  className="fld"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="p. ej. 2500"
                />
                {fieldErrors.salaryExpectation && (
                  <p className="mt-1 text-xs text-danger-deep">{fieldErrors.salaryExpectation}</p>
                )}
              </div>
            </div>

            <div>
              <label className="lbl">Tu CV (PDF)</label>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/50 px-4 py-8 text-center transition hover:border-brand/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF0FF] text-brand">
                  <Upload className="h-5 w-5" />
                </span>
                <p className="text-[13.5px] font-medium text-ink">
                  {file ? file.name : 'Haz clic para elegir tu CV'}
                </p>
                <p className="text-xs text-ink-faint">PDF, hasta 10 MB</p>
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              {fieldErrors.cv && <p className="mt-1 text-xs text-danger-deep">{fieldErrors.cv}</p>}
            </div>

            <Button size="lg" className="w-full" onClick={enviar} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Enviar postulación'}
            </Button>

            <p className="text-center text-xs leading-relaxed text-ink-faint">
              Al enviar aceptas que {plaza.companyName} procese tu CV para este proceso de
              selección. Tus datos no se comparten con otras empresas.
            </p>
          </Panel>
        )}

        <p className="pb-6 text-center text-xs text-ink-faint">
          Con tecnología de Talentia · La IA explica, tú decides.
        </p>
      </main>
    </div>
  );
}
