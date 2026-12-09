import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { backLinkClass, h1Class } from "@/components/form-styles";
import NewRouteForm from "@/components/new-route-form";
import { getCurrentRoutes, getGymBySlug, getGyms } from "@/lib/data";

// Static: the page is prerendered per gym, the form itself runs on the client
export async function generateStaticParams() {
  const gyms = await getGyms();
  return gyms.map((gym) => ({ slug: gym.slug }));
}

export const metadata: Metadata = {
  title: "Add a route",
};

export default async function NewRoutePage({
  params,
}: PageProps<"/gyms/[slug]/routes/new">) {
  const { slug } = await params;
  const gym = await getGymBySlug(slug);
  if (!gym) notFound();

  // Existing walls are suggested in the wall field
  const routes = await getCurrentRoutes(gym.id);
  const walls = [...new Set(routes.map((route) => route.wall))];

  return (
    <div className="max-w-md">
      <Link href={`/gyms/${gym.slug}`} className={backLinkClass}>
        Back to {gym.name}
      </Link>
      <h1 className={`mt-3 ${h1Class}`}>Add a route</h1>
      <p className="mt-3 mb-8 text-muted">
        A new route at {gym.name}. It shows on the gym page as soon as it is saved.
      </p>
      <NewRouteForm gymSlug={gym.slug} walls={walls} />
    </div>
  );
}
