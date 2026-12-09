"use client"; // onSaved is a function: it can only be passed from a Client Component

import { useRouter } from "next/navigation";
import RouteForm from "@/components/route-form";

// Adds a route, then goes to its page
export default function NewRouteForm({ gymSlug, walls }: { gymSlug: string; walls: string[] }) {
  const router = useRouter();

  return (
    <RouteForm
      method="POST"
      url={`/api/gyms/${gymSlug}/routes`}
      walls={walls}
      submitLabel="Add route"
      onSaved={(route) => {
        router.push(`/routes/${route.id}`);
        // The browser may keep the old gym page in its cache: ask for it again
        router.refresh();
      }}
    />
  );
}
