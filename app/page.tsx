import Link from "next/link";
import { h1Class } from "@/components/form-styles";
import RouteColor from "@/components/route-color";
import { getCurrentRoutes, getGyms } from "@/lib/data";

// ISR: gyms change rarely, so the routes shown can be up to an hour old
export const revalidate = 3600;

export default async function Home() {
  const gyms = await getGyms();
  const routesByGym = await Promise.all(gyms.map((gym) => getCurrentRoutes(gym.id)));

  return (
    <div>
      <h1 className={h1Class}>What is on the wall</h1>
      <p className="mt-3 max-w-xl text-muted">
        Pick a gym to see its current routes, wall by wall, and log the ones you climb.
      </p>

      <ul className="mt-10 border-t border-border">
        {gyms.map((gym, i) => {
          const routes = routesByGym[i];
          return (
            <li key={gym.id} className="border-b border-border">
              <Link
                href={`/gyms/${gym.slug}`}
                className="group grid gap-x-6 gap-y-2 py-6 sm:grid-cols-[1fr_auto] sm:items-end"
              >
                <span>
                  <span className="block font-display text-3xl leading-tight font-semibold group-hover:text-accent group-hover:underline underline-offset-4">
                    {gym.name}
                  </span>
                  <span className="text-muted">{gym.city}</span>
                </span>
                <span className="flex flex-col gap-2 sm:items-end">
                  {/* One hold per route on the wall, in its colour */}
                  <span className="flex flex-wrap gap-1.5" aria-hidden="true">
                    {routes.map((route) => (
                      <RouteColor key={route.id} color={route.color} size={16} />
                    ))}
                  </span>
                  <span className="text-sm font-medium">
                    {routes.length} {routes.length === 1 ? "route" : "routes"} on the wall
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mt-10 text-xs text-muted">
        Rendered at {new Date().toLocaleTimeString("en-GB")}
      </p>
    </div>
  );
}
