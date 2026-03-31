import { PrismaClient } from "@prisma/client";
import { EXERCISE_CATALOG } from "../src/lib/exercise-catalog";

const prisma = new PrismaClient();

async function main() {
  for (const exercise of EXERCISE_CATALOG) {
    await prisma.exercise.upsert({
      where: { id: exercise.id },
      update: exercise,
      create: exercise
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
