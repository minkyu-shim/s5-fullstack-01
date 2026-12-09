import type { NextRequest } from "next/server";
import { deleteAscent, parseId } from "@/lib/data";
import { jsonError, serverError } from "@/lib/http";
import { revalidateAscentPages } from "@/lib/revalidate";

// DELETE /api/ascents/4: 204, an empty body. The counter of its route goes down by one.
export async function DELETE(_request: NextRequest, ctx: RouteContext<"/api/ascents/[id]">) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, "The id must be a positive whole number");

  try {
    if (!(await deleteAscent(id))) return jsonError(404, "Ascent not found");
    revalidateAscentPages();
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
