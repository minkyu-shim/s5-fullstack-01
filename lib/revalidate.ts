// The prerendered pages that show routes. A Route Handler calls these after a write,
// so the next visit gets fresh HTML. "page" with [slug]: every gym, the slug does not matter.
import "server-only";
import { revalidatePath } from "next/cache";

// The routes of a gym changed: their number, their list, the walls of the form
export function revalidateRoutePages() {
  revalidatePath("/");
  revalidatePath("/gyms/[slug]", "page");
  revalidatePath("/gyms/[slug]/routes/new", "page");
}

// An ascent changed: the gym pages show the number of ascents of each route
export function revalidateAscentPages() {
  revalidatePath("/gyms/[slug]", "page");
}
