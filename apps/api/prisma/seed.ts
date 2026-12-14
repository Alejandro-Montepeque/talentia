import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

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
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
