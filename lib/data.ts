// Server-only: a Client Component that imports and uses this file fails the build.
// Type imports (import type { Ascent }) are fine: they disappear at build.
// Milestone 3: PostgreSQL through Prisma replaces the JSON files. The pages and the
// API routes call the same functions as before, so they did not change.
import "server-only";
import { cache } from "react";
import {
  Prisma,
  type Ascent as AscentRow,
  type Route as RouteRow,
} from "@/generated/prisma/client";
import type { AscentStyle } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export type Gym = {
  id: number;
  slug: string;
  name: string;
  city: string;
  address: string;
  description: string;
};

export type Route = {
  id: number;
  gymId: number;
  name: string;
  grade: string;
  color: string;
  wall: string;
  setAt: string; // YYYY-MM-DD
  removedAt: string | null; // YYYY-MM-DD, null while the route is on the wall
  ascentCount: number;
};

export type Ascent = {
  id: number;
  routeId: number;
  climberName: string;
  style: AscentStyle;
  date: string; // YYYY-MM-DD
  comment: string | null;
};

// What a user sends to create a row: the server adds the other fields
export type RouteInput = Pick<Route, "name" | "grade" | "color" | "wall">;
export type AscentInput = Pick<Ascent, "climberName" | "style" | "date" | "comment">;

// PATCH: only the fields sent change. removed: true takes the route off the wall today,
// false puts it back.
export type RoutePatch = Partial<RouteInput> & { removed?: boolean };

// The DATE columns come back as a Date at midnight UTC: keep only the day
function toDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function today(): Date {
  return new Date(toDay(new Date()));
}

function toRoute(row: RouteRow): Route {
  return {
    ...row,
    setAt: toDay(row.setAt),
    removedAt: row.removedAt ? toDay(row.removedAt) : null,
  };
}

function toAscent(row: AscentRow): Ascent {
  return { ...row, date: toDay(row.date) };
}

// P2025: no row matches the where clause. P2003: the foreign key points to no row.
function hasCode(err: unknown, code: "P2025" | "P2003"): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

export async function getGyms(): Promise<Gym[]> {
  return prisma.gym.findMany({ orderBy: { id: "asc" } });
}

// cache(): generateMetadata and the page run one query per request, not two
export const getGymBySlug = cache(async (slug: string): Promise<Gym | undefined> => {
  return (await prisma.gym.findUnique({ where: { slug } })) ?? undefined;
});

export async function getGym(id: number): Promise<Gym | undefined> {
  return (await prisma.gym.findUnique({ where: { id } })) ?? undefined;
}

// Routes still on the wall (removedAt is empty), grouped by wall in the page
export async function getCurrentRoutes(gymId: number): Promise<Route[]> {
  const rows = await prisma.route.findMany({
    where: { gymId, removedAt: null },
    orderBy: [{ wall: "asc" }, { id: "asc" }],
  });
  return rows.map(toRoute);
}

export const getRoute = cache(async (id: number): Promise<Route | undefined> => {
  const row = await prisma.route.findUnique({ where: { id } });
  return row ? toRoute(row) : undefined;
});

export async function createRoute(gymId: number, input: RouteInput): Promise<Route> {
  // setAt: the database puts today; removedAt and ascentCount have their defaults
  return toRoute(await prisma.route.create({ data: { gymId, ...input } }));
}

// undefined: no such route
export async function updateRoute(id: number, patch: RoutePatch): Promise<Route | undefined> {
  const { removed, ...fields } = patch;
  try {
    const row = await prisma.route.update({
      where: { id },
      data: {
        ...fields,
        ...(removed !== undefined && { removedAt: removed ? today() : null }),
      },
    });
    return toRoute(row);
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

// The ascents of the route go with it (onDelete: Cascade). false: no such route
export async function deleteRoute(id: number): Promise<boolean> {
  const { count } = await prisma.route.deleteMany({ where: { id } });
  return count === 1;
}

// Newest first. On the same day, the last one logged comes first.
export async function getAscents(routeId: number): Promise<Ascent[]> {
  const rows = await prisma.ascent.findMany({
    where: { routeId },
    orderBy: [{ date: "desc" }, { id: "desc" }],
  });
  return rows.map(toAscent);
}

// The ascent and the counter of its route change together, or not at all.
// increment runs "ascentCount = ascentCount + 1" in the database: two ascents
// logged at the same time both count. undefined: no such route
export async function createAscent(routeId: number, input: AscentInput): Promise<Ascent | undefined> {
  try {
    return await prisma.$transaction(async (tx) => {
      const row = await tx.ascent.create({
        data: { routeId, ...input, date: new Date(input.date) },
      });
      await tx.route.update({
        where: { id: routeId },
        data: { ascentCount: { increment: 1 } },
      });
      return toAscent(row);
    });
  } catch (err) {
    if (hasCode(err, "P2003")) return undefined;
    throw err;
  }
}

// false: no such ascent
export async function deleteAscent(id: number): Promise<boolean> {
  try {
    await prisma.$transaction(async (tx) => {
      const row = await tx.ascent.delete({ where: { id } });
      await tx.route.update({
        where: { id: row.routeId },
        data: { ascentCount: { decrement: 1 } },
      });
    });
    return true;
  } catch (err) {
    if (hasCode(err, "P2025")) return false;
    throw err;
  }
}

// The largest id an Int column of PostgreSQL can hold
const MAX_ID = 2_147_483_647;

// The id comes from the URL, so it is a string: "2" -> 2; "abc", "2.5" or an id
// too large for the database -> null
export function parseId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return id <= MAX_ID ? id : null;
}
