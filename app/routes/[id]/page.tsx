import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AscentSection from "@/components/ascent-section";
import RouteActions from "@/components/route-actions";
import RouteColor from "@/components/route-color";
import { getCurrentRoutes, getGym, getRoute, parseId } from "@/lib/data";
import { formatDate } from "@/lib/format";

// Dynamic: a new route must have its page immediately. The ascents are loaded
// by AscentSection from the API, so a new one shows up without a reload.
export const dynamic = "force-dynamic";

// The id comes from the URL: "abc" is a 404, like an unknown route
async function findRoute(id: string) {
  const routeId = parseId(id);
  return routeId === null ? undefined : getRoute(routeId);
}

export async function generateMetadata({
  params,
}: PageProps<"/routes/[id]">): Promise<Metadata> {
  const { id } = await params;
  const route = await findRoute(id);
  if (!route) return {};
  return { title: `${route.name} (${route.grade})` };
}

export default async function RoutePage({ params }: PageProps<"/routes/[id]">) {
  const { id } = await params;
  const route = await findRoute(id);
  if (!route) notFound();

  const gym = await getGym(route.gymId);
  if (!gym) notFound();
  // The walls of the gym are suggested in the edit form
  const walls = [...new Set((await getCurrentRoutes(gym.id)).map((r) => r.wall))];

  return (
    <div>
      <Link
        href={`/gyms/${gym.slug}`}
        className="text-sm text-muted hover:text-accent"
      >
        ← {gym.name}
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <RouteColor color={route.color} />
        <h1 className="text-3xl font-bold tracking-tight">{route.name}</h1>
        <span className="rounded bg-accent px-2 py-0.5 font-mono text-sm font-semibold text-background">
          {route.grade}
        </span>
      </div>

      <dl className="mt-4 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        <dt className="text-muted">Wall</dt>
        <dd>{route.wall}</dd>
        <dt className="text-muted">Colour</dt>
        <dd className="capitalize">{route.color}</dd>
        <dt className="text-muted">Set on</dt>
        <dd>{formatDate(route.setAt)}</dd>
        {route.removedAt && (
          <>
            <dt className="text-muted">Removed on</dt>
            <dd>{formatDate(route.removedAt)}</dd>
          </>
        )}
      </dl>

      <RouteActions route={route} gymSlug={gym.slug} walls={walls} />

      <AscentSection routeId={route.id} />

      <p className="mt-8 text-xs text-muted">
        Rendered at {new Date().toLocaleTimeString("en-GB")}
      </p>
    </div>
  );
}
