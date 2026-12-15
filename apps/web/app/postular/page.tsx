import { Panel } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { Button } from '@/components/ui/button';
import { Logo, MapPin, Money, Upload, Candidatos } from '@/components/brand/icons';
import { plazaPublica as p } from '@/lib/mock';

/** Página pública de postulación — lo que ve el candidato por el link. Sin cuenta. */
export default function PostularPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-2.5 px-5 py-3.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">
            {p.empresa.slice(0, 1)}
          </span>
          <span className="text-[14px] font-semibold text-ink">{p.empresa}</span>
          <span className="ml-auto flex items-center gap-1.5 text-[12px] text-ink-faint">
            vía <Logo className="h-4 w-4" /> Talentia
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-5 py-8">
        {/* Contexto de la plaza */}
        <Panel className="p-6">
          <Pill tone="violet">Proceso: Desarrollo</Pill>
          <h1 className="mt-2 text-[24px] font-bold tracking-tight text-ink">{p.titulo}</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-[13px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1">
              <MapPin className="h-3.5 w-3.5" />
              {p.ubicacion}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1">
              <Money className="h-3.5 w-3.5" />
              {p.salario}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1">
              <Candidatos className="h-3.5 w-3.5" />
              {p.vacantes} vacantes
            </span>
          </div>
          <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">{p.descripcion}</p>
        </Panel>

        {/* Formulario */}
        <Panel className="space-y-4 p-6">
          <h2 className="text-[17px] font-semibold text-ink">Postúlate</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="lbl">Nombre completo</label>
              <input className="fld" placeholder="Tu nombre y apellido" />
            </div>
            <div>
              <label className="lbl">Correo</label>
              <input className="fld" type="email" placeholder="tu@correo.com" />
            </div>
            <div>
              <label className="lbl">Teléfono</label>
              <input className="fld" placeholder="+503 0000 0000" />
            </div>
            <div className="sm:col-span-2">
              <label className="lbl">Expectativa salarial (USD / mes)</label>
              <input className="fld" placeholder="p. ej. 2,500" />
            </div>
          </div>

          <div>
            <label className="lbl">Tu CV (PDF)</label>
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/50 px-4 py-8 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF0FF] text-brand">
                <Upload className="h-5 w-5" />
              </span>
              <p className="text-[13.5px] font-medium text-ink">Arrastra tu CV o haz clic</p>
              <p className="text-xs text-ink-faint">PDF, hasta 10 MB</p>
            </div>
          </div>

          <Button size="lg" className="w-full">
            Enviar postulación
          </Button>

          <p className="text-center text-xs leading-relaxed text-ink-faint">
            Al enviar aceptas que {p.empresa} procese tu CV para este proceso de selección. Tus
            datos no se comparten con otras empresas.
          </p>
        </Panel>

        <p className="pb-6 text-center text-xs text-ink-faint">
          Con tecnología de Talentia · La IA explica, tú decides.
        </p>
      </main>
    </div>
  );
}
