import { Panel, PageHeader } from '@/components/brand/panel';
import { Pill } from '@/components/brand/pill';
import { Avatar } from '@/components/brand/avatar';
import { Button } from '@/components/ui/button';
import { Plus } from '@/components/brand/icons';

const equipo = [
  { nombre: 'Alejandro Montepeque', correo: 'admin@acme.com', rol: 'Admin RH' },
  { nombre: 'Daniela Soto', correo: 'daniela@acme.com', rol: 'Head hunter' },
  { nombre: 'Rodrigo Pineda', correo: 'rodrigo@acme.com', rol: 'Head hunter' },
];

export default function EquipoPage() {
  return (
    <div className="space-y-6">
      <PageHeader titulo="Equipo" subtitulo="Quién tiene acceso al espacio de tu empresa.">
        <Button>
          <Plus className="h-4 w-4" />
          Invitar usuario
        </Button>
      </PageHeader>

      <Panel className="overflow-hidden">
        <ul className="divide-y divide-border">
          {equipo.map((u) => (
            <li key={u.correo} className="flex items-center gap-3 px-4 py-3.5">
              <Avatar name={u.nombre} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-ink">{u.nombre}</p>
                <p className="truncate text-[13px] text-ink-faint">{u.correo}</p>
              </div>
              <Pill tone={u.rol === 'Admin RH' ? 'brand' : 'neutral'}>{u.rol}</Pill>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
