import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { backLinkClass, buttonClass, h1Class, h2Class } from "@/components/form-styles";
import RouteTag from "@/components/route-tag";
import { getCurrentRoutes, getGymBySlug, getGyms, type Route } from "@/lib/data";

// SSG + ISR: the routes are in the HTML for SEO, new routes appear within a minute
export const revalidate = 60;

export async function generateStaticParams() {
  const gyms = await getGyms();
  return gyms.map((gym) => ({ slug: gym.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/gyms/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const gym = await getGymBySlug(slug);
  if (!gym) return {};
  return {
    title: `Climbing routes at ${gym.name}`,
    description: `The routes currently set at ${gym.name} in ${gym.city}, with their grade and colour.`,
  };
}

export default async function GymPage({ params }: PageProps<"/gyms/[slug]">) {
  const { slug } = await params;
  const gym = await getGymBySlug(slug);
  if (!gym) notFound();

  const routes = await getCurrentRoutes(gym.id);
  const walls = Map.groupBy(routes, (route) => route.wall);

  return (
    <div>
      <Link href="/" className={backLinkClass}>
        All gyms
      </Link>
      <h1 className={`mt-3 ${h1Class}`}>{gym.name}</h1>
      <p className="mt-2 text-muted">{gym.address}</p>
      <p className="mt-5 max-w-2xl">{gym.description}</p>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-b-2 border-foreground pb-3">
        <h2 className={h2Class}>
          On the wall now{" "}
          <span className="font-sans text-base font-medium text-muted">
            {routes.length} {routes.length === 1 ? "route" : "routes"}
          </span>
        </h2>
        <Link href={`/gyms/${gym.slug}/routes/new`} className={buttonClass}>
          Add a route
        </Link>
      </div>
      {routes.length === 0 && (
        <p className="mt-6 text-muted">
          Nothing is set right now. Add the first route when the setters are done.
        </p>
      )}
      {[...walls].map(([wall, wallRoutes]) => (
        <section key={wall} aria-labelledby={`wall-${wall}`} className="mt-8">
          <h3 id={`wall-${wall}`} className="font-display text-2xl font-semibold">
            {wall}
          </h3>
          <RouteList routes={wallRoutes} />
        </section>
      ))}

      <p className="mt-12 text-xs text-muted">
        Rendered at {new Date().toLocaleTimeString("en-GB")}
      </p>
    </div>
  );
}

// Like the setting board of the gym: tag, name, how many people climbed it
function RouteList({ routes }: { routes: Route[] }) {
  return (
    <ul className="mt-2 border-t border-border">
      {routes.map((route) => (
        <li key={route.id} className="border-b border-border">
          <Link
            href={`/routes/${route.id}`}
            className="group flex items-center gap-4 py-3"
          >
            <span className="w-20 shrink-0">
              <RouteTag grade={route.grade} color={route.color} />
            </span>
            <span className="flex-1 text-lg font-medium group-hover:text-accent group-hover:underline underline-offset-4">
              {route.name}
            </span>
            <span className="text-sm text-muted">
              {route.ascentCount} {route.ascentCount === 1 ? "ascent" : "ascents"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
