// Server-only: a Client Component that imports and uses this file fails the build.
// Type imports (import type { Ascent }) are fine: they disappear at build.
import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AscentStyle } from "@/lib/constants";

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
  setAt: string;
  removedAt: string | null;
};

export type Ascent = {
  id: number;
  routeId: number;
  climberName: string;
  style: AscentStyle;
  date: string;
  comment: string | null;
};

// What a user sends to create a row: the server adds the other fields
export type RouteInput = Pick<Route, "name" | "grade" | "color" | "wall">;
export type AscentInput = Pick<Ascent, "climberName" | "style" | "date" | "comment">;

// JSON files stand in for the database until Prisma (Milestone 3).
// The pages and the API routes call these functions: only this file will change.

// Read on every call, so a page or an API route sees the last write
async function read<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(path.join(process.cwd(), "data", file), "utf8"));
}

async function write(file: string, data: unknown): Promise<void> {
  await writeFile(path.join(process.cwd(), "data", file), JSON.stringify(data, null, 2) + "\n");
}

function nextId(rows: { id: number }[]): number {
  return Math.max(0, ...rows.map((row) => row.id)) + 1;
}

export async function getGyms(): Promise<Gym[]> {
  return read<Gym[]>("gyms.json");
}

export async function getGymBySlug(slug: string): Promise<Gym | undefined> {
  return (await getGyms()).find((gym) => gym.slug === slug);
}

export async function getGym(id: number): Promise<Gym | undefined> {
  return (await getGyms()).find((gym) => gym.id === id);
}

// Routes still on the wall (removedAt is empty)
export async function getCurrentRoutes(gymId: number): Promise<Route[]> {
  const routes = await read<Route[]>("routes.json");
  return routes.filter((route) => route.gymId === gymId && !route.removedAt);
}

export async function getRoute(id: number): Promise<Route | undefined> {
  return (await read<Route[]>("routes.json")).find((route) => route.id === id);
}

export async function createRoute(gymId: number, input: RouteInput): Promise<Route> {
  const routes = await read<Route[]>("routes.json");
  const route: Route = {
    id: nextId(routes),
    gymId,
    ...input,
    setAt: new Date().toISOString().slice(0, 10),
    removedAt: null,
  };
  await write("routes.json", [...routes, route]);
  return route;
}

// Newest first. On the same day, the last one logged comes first.
export async function getAscents(routeId: number): Promise<Ascent[]> {
  return (await read<Ascent[]>("ascents.json"))
    .filter((ascent) => ascent.routeId === routeId)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export async function createAscent(routeId: number, input: AscentInput): Promise<Ascent> {
  const ascents = await read<Ascent[]>("ascents.json");
  const ascent: Ascent = { id: nextId(ascents), routeId, ...input };
  await write("ascents.json", [...ascents, ascent]);
  return ascent;
}

// The id comes from the URL, so it is a string: "2" -> 2, "abc" or "2.5" -> null
export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}
