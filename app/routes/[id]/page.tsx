import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AscentSection from "@/components/ascent-section";
import RouteActions from "@/components/route-actions";
import { backLinkClass, h1Class } from "@/components/form-styles";
import RouteColor from "@/components/route-color";
import RouteTag from "@/components/route-tag";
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
      <Link href={`/gyms/${gym.slug}`} className={backLinkClass}>
        Back to {gym.name}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <RouteTag grade={route.grade} color={route.color} size="lg" />
        <h1 className={h1Class}>{route.name}</h1>
      </div>

      {route.removedAt && (
        <p className="mt-5 border-l-4 border-muted pl-3 text-muted">
          Taken off the wall on {formatDate(route.removedAt)}. Its ascents stay in the log.
        </p>
      )}

      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
        <div>
          <dt className="text-sm text-muted">Wall</dt>
          <dd className="font-medium">{route.wall}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Holds</dt>
          <dd className="flex items-center gap-2 font-medium capitalize">
            <RouteColor color={route.color} />
            {route.color}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Set on</dt>
          <dd className="font-medium">{formatDate(route.setAt)}</dd>
        </div>
      </dl>

      <RouteActions route={route} gymSlug={gym.slug} walls={walls} />

      <AscentSection routeId={route.id} />

      <p className="mt-12 text-xs text-muted">
        Rendered at {new Date().toLocaleTimeString("en-GB")}
      </p>
    </div>
  );
}
