// npm run reset-data: empties the tables, then inserts data/seed/*.json.
// Runs outside Next.js, so it creates its own client instead of importing lib/prisma.ts.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type AscentStyle } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function seed<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(`data/seed/${file}`, "utf8"));
}

type SeedGym = { id: number; slug: string; name: string; city: string; address: string; description: string };
type SeedRoute = {
  id: number;
  gymId: number;
  name: string;
  grade: string;
  color: string;
  wall: string;
  setAt: string;
  removedAt: string | null;
};
type SeedAscent = {
  id: number;
  routeId: number;
  climberName: string;
  style: AscentStyle;
  date: string;
  comment: string | null;
};

// "2026-11-04" -> midnight UTC, the value PostgreSQL keeps in a DATE column
function day(value: string): Date {
  return new Date(value);
}

async function main() {
  const gyms = await seed<SeedGym[]>("gyms.json");
  const routes = await seed<SeedRoute[]>("routes.json");
  const ascents = await seed<SeedAscent[]>("ascents.json");

  await prisma.$executeRaw`TRUNCATE TABLE "Ascent", "Route", "Gym" RESTART IDENTITY`;

  // The ids are in the URLs (/routes/2), so the seed keeps them
  await prisma.gym.createMany({ data: gyms });
  await prisma.route.createMany({
    data: routes.map((route) => ({
      ...route,
      setAt: day(route.setAt),
      removedAt: route.removedAt ? day(route.removedAt) : null,
      ascentCount: ascents.filter((ascent) => ascent.routeId === route.id).length,
    })),
  });
  await prisma.ascent.createMany({
    data: ascents.map((ascent) => ({ ...ascent, date: day(ascent.date) })),
  });

  // Inserting explicit ids does not move the sequences: the next new route would get id 1
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Gym"', 'id'), (SELECT MAX(id) FROM "Gym"))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Route"', 'id'), (SELECT MAX(id) FROM "Route"))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Ascent"', 'id'), (SELECT MAX(id) FROM "Ascent"))`;

  console.log(`Seeded ${gyms.length} gyms, ${routes.length} routes, ${ascents.length} ascents`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
