import { Logo, Spark, Check } from './icons';

/** Panel oscuro de marca para Login / Registro: slogan + las 3 voces. */
export function AuthHero({
  titulo = (
    <>
      La IA explica.
      <br />
      Tú decides.
    </>
  ),
  subtitulo = 'Filtra rápido con un score que se justifica. Ningún agente descarta por su cuenta: la decisión final es tuya.',
}: {
  titulo?: React.ReactNode;
  subtitulo?: string;
}) {
  return (
    <div className="rail-gradient relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
      <div className="flex items-center gap-2.5">
        <Logo />
        <span className="font-display text-lg font-bold tracking-tight">Talentia</span>
      </div>

      <div className="relative z-10">
        <h1 className="font-display text-[38px] font-bold leading-[1.05] tracking-tight">
          {titulo}
        </h1>
        <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/70">{subtitulo}</p>

        <ul className="mt-9 space-y-3">
          <li className="flex items-center gap-3 text-[13.5px]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
              <span className="h-2 w-2 rounded-full bg-violet-soft" />
            </span>
            <span>
              <span className="font-medium text-white">Dato</span>
              <span className="text-white/55"> — lo que dice el CV.</span>
            </span>
          </li>
          <li className="flex items-center gap-3 text-[13.5px]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ai/15 text-ai">
              <Spark className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="font-medium text-white">IA</span>
              <span className="text-white/55"> — ordena, puntúa y explica.</span>
            </span>
          </li>
          <li className="flex items-center gap-3 text-[13.5px]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success/20 text-success">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="font-medium text-white">Decisión</span>
              <span className="text-white/55"> — la tomas tú.</span>
            </span>
          </li>
        </ul>
      </div>

      <p className="relative z-10 text-[12px] text-white/40">
        Reclutamiento con IA para equipos internos de RH.
      </p>

      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ai/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-violet/20 blur-3xl" />
    </div>
  );
}
