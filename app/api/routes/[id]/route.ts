import type { NextRequest } from "next/server";
import { deleteRoute, getRoute, parseId, updateRoute } from "@/lib/data";
import { jsonError, readJson, serverError } from "@/lib/http";
import { revalidateRoutePages } from "@/lib/revalidate";
import { validateRoutePatch } from "@/lib/validate";

type Context = RouteContext<"/api/routes/[id]">;

const BAD_ID = "The id must be a positive whole number";

// GET /api/routes/2: one route
export async function GET(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, BAD_ID);

  try {
    const route = await getRoute(id);
    if (!route) return jsonError(404, "Route not found");
    return Response.json(route);
  } catch (err) {
    return serverError(err);
  }
}

// PATCH /api/routes/2 with some of { name, grade, color, wall, removed }: 200 with the route
export async function PATCH(request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, BAD_ID);

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateRoutePatch(parsed.body);
  if (!result.ok) {
    return Object.keys(result.fields).length > 0
      ? jsonError(422, "Invalid route", result.fields)
      : jsonError(422, "Nothing to change: send name, grade, color, wall or removed");
  }

  try {
    const route = await updateRoute(id, result.data);
    if (!route) return jsonError(404, "Route not found");
    revalidateRoutePages();
    return Response.json(route);
  } catch (err) {
    return serverError(err);
  }
}

// DELETE /api/routes/2: 204, an empty body. Its ascents are deleted with it.
export async function DELETE(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, BAD_ID);

  try {
    if (!(await deleteRoute(id))) return jsonError(404, "Route not found");
    revalidateRoutePages();
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
