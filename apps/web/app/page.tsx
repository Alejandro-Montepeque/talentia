import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">Talentia</h1>
        <p className="max-w-md text-muted-foreground">
          Reclutamiento con IA: filtra rápido, con un score que se puede justificar. La decisión
          final siempre es del head hunter.
        </p>
      </div>
      <div className="flex gap-3">
        <Link href="/login" className={buttonVariants()}>
          Iniciar sesión
        </Link>
        <Link href="/register" className={buttonVariants({ variant: 'outline' })}>
          Registrar empresa
        </Link>
      </div>
    </main>
  );
}
