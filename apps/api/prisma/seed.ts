import { PrismaClient, RubricKind, Role, VacancyStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const BCRYPT_ROUNDS = 12;

// Credenciales de acceso demo para desarrollo. La contraseña cumple el mínimo de 12
// caracteres que exige el registro. No usar fuera de entornos de desarrollo.
const DEMO_COMPANY_ID = 'company-demo';
const DEMO_EMAIL = 'admin@demo.test';
const DEMO_PASSWORD = 'DemoTalentia2026';

async function main() {
  const plan = await prisma.plan.upsert({
    where: { id: 'plan-mvp' },
    update: {},
    create: {
      id: 'plan-mvp',
      name: 'MVP',
      priceMonthly: 49,
      maxVacancies: 3,
      maxCvPerMonth: 150,
      maxUsers: 5,
    },
  });
  console.log(`Plan base listo: ${plan.name} (${plan.id})`);

  const company = await prisma.company.upsert({
    where: { id: DEMO_COMPANY_ID },
    update: {},
    create: {
      id: DEMO_COMPANY_ID,
      name: 'Demo',
      planId: plan.id,
    },
  });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);
  const admin = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      companyId: company.id,
      name: 'Admin Demo',
      email: DEMO_EMAIL,
      passwordHash,
      role: Role.ADMIN_RH,
    },
  });
  console.log(`Usuario demo listo: ${admin.email} / ${DEMO_PASSWORD} (${admin.role})`);

  // Proceso demo "Desarrollo" con un flujo de 5 etapas (hito 2).
  const proceso = await prisma.process.upsert({
    where: { id: 'process-demo-dev' },
    update: {},
    create: {
      id: 'process-demo-dev',
      companyId: company.id,
      name: 'Desarrollo',
      category: 'Tecnología',
      description:
        'Recibimos CVs por el link, filtramos con el score de la IA, prueba técnica, entrevista con el líder técnico y oferta.',
      stages: {
        create: [
          { position: 0, name: 'Recepción de CVs', note: 'Llegan por el link público.' },
          { position: 1, name: 'Filtro con IA', note: 'Score explicable contra la rúbrica.' },
          { position: 2, name: 'Prueba técnica', note: 'Reto según el puesto.' },
          { position: 3, name: 'Entrevista con líder técnico', note: null },
          { position: 4, name: 'Oferta', note: 'Propuesta económica y cierre.' },
        ],
      },
    },
  });
  console.log(`Proceso demo listo: ${proceso.name} (${proceso.id})`);

  // Plaza demo publicada, con rúbrica, colgando del proceso (hito 3).
  const vacancy = await prisma.vacancy.upsert({
    where: { publicSlug: 'backend-sr-demo01' },
    update: {},
    create: {
      companyId: company.id,
      processId: proceso.id,
      title: 'Desarrollador Backend Sr.',
      location: 'San Salvador',
      employmentMode: 'Híbrido',
      salaryMin: 2200,
      salaryMax: 2800,
      openings: 2,
      description:
        'Buscamos una persona con experiencia construyendo servicios en Node.js y TypeScript, sólida en PostgreSQL y APIs REST.',
      status: VacancyStatus.OPEN,
      publicSlug: 'backend-sr-demo01',
      criteria: {
        create: [
          { position: 0, kind: RubricKind.REQUIRED, label: 'Node.js + TypeScript (3+ años)', weight: 30 },
          { position: 1, kind: RubricKind.REQUIRED, label: 'PostgreSQL y diseño de datos', weight: 25 },
          { position: 2, kind: RubricKind.REQUIRED, label: 'APIs REST en producción', weight: 20 },
          { position: 3, kind: RubricKind.DESIRED, label: 'NestJS', weight: 15 },
          { position: 4, kind: RubricKind.DESIRED, label: 'Inglés técnico', weight: 10 },
        ],
      },
    },
  });
  console.log(`Plaza demo lista: ${vacancy.title} — /postular/${vacancy.publicSlug}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
