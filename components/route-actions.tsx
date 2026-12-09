"use client"; // State and click handlers: it runs in the browser

import { useRouter } from "next/navigation";
import { useState } from "react";
import ConfirmButton from "@/components/confirm-button";
import { errorClass } from "@/components/form-styles";
import RouteForm from "@/components/route-form";
import { NETWORK_ERROR, readApiError } from "@/lib/api-error";
import type { Route } from "@/lib/data";

type Props = {
  route: Route;
  gymSlug: string;
  walls: string[];
};

// Edit, take off the wall or put back, delete. The page is dynamic:
// router.refresh() renders it again with the new data.
export default function RouteActions({ route, gymSlug, walls }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const removed = route.removedAt !== null;

  // PATCH /api/routes/[id] with { removed }
  async function toggleRemoved() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/routes/${route.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ removed: !removed }),
      });
      if (res.ok) router.refresh();
      else setError((await readApiError(res)).error);
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setPending(false);
    }
  }

  if (editing) {
    return (
      <section aria-labelledby="edit-route" className="mt-6 max-w-md rounded-lg border border-border bg-card p-5">
        <h2 id="edit-route" className="mb-4 text-lg font-semibold">
          Edit the route
        </h2>
        <RouteForm
          method="PATCH"
          url={`/api/routes/${route.id}`}
          initial={route}
          walls={walls}
          submitLabel="Save changes"
          onSaved={() => {
            setEditing(false);
            router.refresh();
          }}
          onCancel={() => setEditing(false)}
        />
      </section>
    );
  }

  const link = "text-sm font-medium text-accent hover:underline disabled:opacity-60";

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
      <button type="button" onClick={() => setEditing(true)} className={link}>
        Edit
      </button>
      <button type="button" onClick={toggleRemoved} disabled={pending} className={link}>
        {pending ? "Saving..." : removed ? "Put back on the wall" : "Mark as removed"}
      </button>
      <ConfirmButton
        label="Delete"
        question={`Delete this route and its ${route.ascentCount} ${route.ascentCount === 1 ? "ascent" : "ascents"}?`}
        url={`/api/routes/${route.id}`}
        onDone={() => {
          router.push(`/gyms/${gymSlug}`);
          router.refresh();
        }}
      />
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
    </div>
  );
}
