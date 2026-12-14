import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const PANTALLAS_MVP = [
  { titulo: 'Plazas', estado: 'Hito 4', nota: 'Listado y gestión de vacantes.' },
  { titulo: 'Crear/editar plaza + rúbrica', estado: 'Hito 4', nota: 'Formulario con skills obligatorias/deseables.' },
  { titulo: 'Ranking + detalle del candidato', estado: 'Hito 4', nota: 'Score explicable y ver/descargar CV.' },
  { titulo: 'Página pública de carga', estado: 'Hito 2', nota: 'Link público para que el candidato suba su CV.' },
];

export default function DashboardHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Panel</h1>
        <p className="text-muted-foreground">
          Base multi-tenant lista (hito 1). Las pantallas del MVP llegan en los próximos hitos.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {PANTALLAS_MVP.map((p) => (
          <Card key={p.titulo}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                {p.titulo}
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {p.estado}
                </span>
              </CardTitle>
              <CardDescription>{p.nota}</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">Próximamente.</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
