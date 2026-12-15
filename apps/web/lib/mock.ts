/**
 * Datos de EJEMPLO para maquetar el diseño del MVP.
 * No vienen del backend: cada pantalla se conectará a datos reales en su hito.
 * Mantener aquí (no en los componentes) para borrarlos de un solo lugar.
 */

export type EstadoPlaza = 'abierta' | 'pausada' | 'cerrada';

export interface Plaza {
  id: string;
  titulo: string;
  proceso: string;
  ubicacion: string;
  modalidad: string;
  estado: EstadoPlaza;
  cvsNuevos: number;
  cvsTotal: number;
  posiblesDuplicados: number;
  topScore: number;
}

export const plazas: Plaza[] = [
  {
    id: 'pl-backend',
    titulo: 'Desarrollador Backend Sr.',
    proceso: 'Desarrollo',
    ubicacion: 'San Salvador',
    modalidad: 'Híbrido',
    estado: 'abierta',
    cvsNuevos: 7,
    cvsTotal: 42,
    posiblesDuplicados: 2,
    topScore: 91,
  },
  {
    id: 'pl-devops',
    titulo: 'Ingeniero DevOps',
    proceso: 'Desarrollo',
    ubicacion: 'Remoto',
    modalidad: 'Remoto',
    estado: 'abierta',
    cvsNuevos: 3,
    cvsTotal: 18,
    posiblesDuplicados: 1,
    topScore: 84,
  },
  {
    id: 'pl-frontend',
    titulo: 'Desarrollador Frontend',
    proceso: 'Desarrollo',
    ubicacion: 'San Salvador',
    modalidad: 'Híbrido',
    estado: 'pausada',
    cvsNuevos: 0,
    cvsTotal: 29,
    posiblesDuplicados: 0,
    topScore: 88,
  },
  {
    id: 'pl-supervisor',
    titulo: 'Supervisor de Planta',
    proceso: 'Planta',
    ubicacion: 'Santa Ana',
    modalidad: 'Presencial',
    estado: 'abierta',
    cvsNuevos: 5,
    cvsTotal: 23,
    posiblesDuplicados: 0,
    topScore: 76,
  },
];

export interface Proceso {
  id: string;
  nombre: string;
  categoria: string;
  etapasN: number;
  puestos: string[];
  plazasAbiertas: number;
}

export const procesos: Proceso[] = [
  {
    id: 'pr-desarrollo',
    nombre: 'Desarrollo',
    categoria: 'Tecnología',
    etapasN: 5,
    puestos: ['Backend', 'Frontend', 'DevOps'],
    plazasAbiertas: 3,
  },
  {
    id: 'pr-planta',
    nombre: 'Planta',
    categoria: 'Operaciones',
    etapasN: 4,
    puestos: ['Supervisor', 'Operario', 'Calidad'],
    plazasAbiertas: 1,
  },
  {
    id: 'pr-comercial',
    nombre: 'Comercial',
    categoria: 'Ventas',
    etapasN: 4,
    puestos: ['Ejecutivo', 'KAM'],
    plazasAbiertas: 0,
  },
  {
    id: 'pr-administrativo',
    nombre: 'Administrativo',
    categoria: 'Soporte',
    etapasN: 3,
    puestos: ['Asistente', 'Contador'],
    plazasAbiertas: 0,
  },
];

export interface Etapa {
  nombre: string;
  nota: string;
}

/** Etapas propuestas por la IA para el proceso "Desarrollo". */
export const etapasDesarrollo: Etapa[] = [
  { nombre: 'Recepción de CVs', nota: 'Llegan por el link público.' },
  { nombre: 'Filtro con IA', nota: 'Score explicable contra la rúbrica de la plaza.' },
  { nombre: 'Prueba técnica', nota: 'Reto según el puesto (backend ≠ devops).' },
  { nombre: 'Entrevista con líder técnico', nota: 'Valida criterio y fit de equipo.' },
  { nombre: 'Oferta', nota: 'Propuesta económica y cierre.' },
];

export interface Criterio {
  nombre: string;
  peso: number;
}

/** Rúbrica de ejemplo — vive en la plaza, propuesta por la IA. */
export const rubricaObligatorias: Criterio[] = [
  { nombre: 'Node.js + TypeScript (3+ años)', peso: 30 },
  { nombre: 'PostgreSQL y diseño de datos', peso: 25 },
  { nombre: 'APIs REST en producción', peso: 20 },
];

export const rubricaDeseables: Criterio[] = [
  { nombre: 'NestJS', peso: 10 },
  { nombre: 'Experiencia con pgvector / IA', peso: 10 },
  { nombre: 'Inglés técnico', peso: 5 },
];

export interface Candidato {
  id: string;
  nombre: string;
  score: number;
  resumen: string;
  destacado: string;
  bandera?: string;
  estado: 'nuevo' | 'aprobado' | 'descartado';
}

export const candidatos: Candidato[] = [
  {
    id: 'c-1',
    nombre: 'María Fernanda Alas',
    score: 91,
    resumen: '5 años en backend Node/TS, lideró la migración de un monolito a servicios.',
    destacado: 'Cumple las 3 obligatorias',
    estado: 'nuevo',
  },
  {
    id: 'c-2',
    nombre: 'Carlos Mejía Portillo',
    score: 84,
    resumen: '4 años con Node y Postgres; experiencia en APIs de alto tráfico.',
    destacado: 'Sin experiencia con pgvector',
    estado: 'nuevo',
  },
  {
    id: 'c-3',
    nombre: 'José Luis Ramírez',
    score: 78,
    resumen: '3 años, fuerte en Postgres; TypeScript en proyectos personales.',
    destacado: 'TS aún no en producción',
    bandera: 'Posible duplicado',
    estado: 'nuevo',
  },
  {
    id: 'c-4',
    nombre: 'Andrea Sofía Guzmán',
    score: 63,
    resumen: '2 años, perfil más frontend; busca moverse a backend.',
    destacado: 'No cumple años de experiencia',
    estado: 'nuevo',
  },
];

export interface DesgloseItem {
  criterio: string;
  obligatorio: boolean;
  cumple: 'sí' | 'parcial' | 'no';
  peso: number;
  evidencia: string;
}

export const desgloseTop: DesgloseItem[] = [
  {
    criterio: 'Node.js + TypeScript (3+ años)',
    obligatorio: true,
    cumple: 'sí',
    peso: 30,
    evidencia: '"5 años construyendo servicios en Node.js y TypeScript" — pág. 1 del CV.',
  },
  {
    criterio: 'PostgreSQL y diseño de datos',
    obligatorio: true,
    cumple: 'sí',
    peso: 25,
    evidencia: '"Diseñé el esquema y optimicé consultas en PostgreSQL" — experiencia en Acme.',
  },
  {
    criterio: 'APIs REST en producción',
    obligatorio: true,
    cumple: 'sí',
    peso: 20,
    evidencia: '"APIs REST sirviendo ~2M req/día" — proyecto destacado.',
  },
  {
    criterio: 'NestJS',
    obligatorio: false,
    cumple: 'parcial',
    peso: 10,
    evidencia: 'Menciona Express; NestJS solo en un proyecto personal.',
  },
  {
    criterio: 'Experiencia con pgvector / IA',
    obligatorio: false,
    cumple: 'no',
    peso: 10,
    evidencia: 'No se encontró evidencia en el CV.',
  },
];

/** Dos CVs que la IA marcó como posible duplicado. */
export interface CampoComparado {
  campo: string;
  a: string;
  b: string;
  match: 'igual' | 'parcial' | 'distinto';
  resaltado?: boolean;
}

export const comparacion: CampoComparado[] = [
  { campo: 'Nombre', a: 'José Luis Ramírez', b: 'J. Luis Ramírez G.', match: 'parcial' },
  { campo: 'Correo', a: 'jlramirez@gmail.com', b: 'joseluis.r@outlook.com', match: 'distinto' },
  { campo: 'Teléfono', a: '+503 7845 1290', b: '+503 7845 1290', match: 'igual', resaltado: true },
  { campo: 'Último empleador', a: 'Datacorp S.A.', b: 'Datacorp', match: 'igual', resaltado: true },
  { campo: 'Universidad', a: 'UCA', b: 'Universidad Centroamericana', match: 'parcial' },
  {
    campo: 'Certificación',
    a: 'AWS SAA · 2023 · ID 7F2C',
    b: 'AWS SAA · 2023 · ID 7F2C',
    match: 'igual',
    resaltado: true,
  },
];

export const plazaPublica = {
  empresa: 'Acme S.A.',
  titulo: 'Desarrollador Backend Sr.',
  ubicacion: 'San Salvador · Híbrido',
  salario: 'USD 2,200 – 2,800 / mes',
  vacantes: 2,
  descripcion:
    'Buscamos una persona con experiencia construyendo servicios en Node.js y TypeScript, sólida en PostgreSQL y APIs REST, para sumarse a nuestro equipo de plataforma.',
};
