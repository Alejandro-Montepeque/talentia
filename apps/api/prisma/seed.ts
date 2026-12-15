import { PrismaClient, Role } from '@prisma/client';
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
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
