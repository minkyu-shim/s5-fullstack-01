import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { createRoute, getGymBySlug } from "@/lib/data";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateRouteInput } from "@/lib/validate";

// POST /api/gyms/canal-bloc-paris/routes: { name, grade, color, wall }
export async function POST(request: NextRequest, ctx: RouteContext<"/api/gyms/[slug]/routes">) {
  const { slug } = await ctx.params;

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateRouteInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid route", result.fields);

  try {
    const gym = await getGymBySlug(slug);
    if (!gym) return jsonError(404, "Gym not found");
    const route = await createRoute(gym.id, result.data);

    // Three prerendered pages depend on the routes of a gym
    revalidatePath("/"); // the number of routes
    revalidatePath(`/gyms/${gym.slug}`); // the list of routes
    revalidatePath(`/gyms/${gym.slug}/routes/new`); // the walls suggested in the form

    return Response.json(route, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
