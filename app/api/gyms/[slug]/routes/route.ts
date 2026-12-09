import type { NextRequest } from "next/server";
import { createRoute, getCurrentRoutes, getGymBySlug } from "@/lib/data";
import { jsonError, readJson, serverError } from "@/lib/http";
import { revalidateRoutePages } from "@/lib/revalidate";
import { validateRouteInput } from "@/lib/validate";

type Context = RouteContext<"/api/gyms/[slug]/routes">;

// GET /api/gyms/canal-bloc-paris/routes: the routes on the wall, sorted by wall
export async function GET(_request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  try {
    const gym = await getGymBySlug(slug);
    if (!gym) return jsonError(404, "Gym not found");
    return Response.json(await getCurrentRoutes(gym.id));
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/gyms/canal-bloc-paris/routes: { name, grade, color, wall }
export async function POST(request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateRouteInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid route", result.fields);

  try {
    const gym = await getGymBySlug(slug);
    if (!gym) return jsonError(404, "Gym not found");
    const route = await createRoute(gym.id, result.data);
    revalidateRoutePages();

    return Response.json(route, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
