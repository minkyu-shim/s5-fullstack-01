import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { createAscent, getAscents, getRoute, parseId } from "@/lib/data";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateAscentInput } from "@/lib/validate";

type Context = RouteContext<"/api/routes/[id]/ascents">;

// GET /api/routes/2/ascents: the ascents of one route, newest first
export async function GET(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, "The id must be a positive whole number");

  try {
    if (!(await getRoute(id))) return jsonError(404, "Route not found");
    return Response.json(await getAscents(id));
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/routes/2/ascents: { climberName, style, date, comment? }
// The gym pages show the number of ascents of each route: revalidate them all.
export async function POST(request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, "The id must be a positive whole number");

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateAscentInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid ascent", result.fields);

  try {
    const ascent = await createAscent(id, result.data);
    if (!ascent) return jsonError(404, "Route not found");
    revalidatePath("/gyms/[slug]", "page");
    return Response.json(ascent, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
