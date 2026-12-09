"use client"; // State and effects: the ascents are read from the API in the browser

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AscentForm from "@/components/ascent-form";
import ConfirmButton from "@/components/confirm-button";
import { errorClass } from "@/components/form-styles";
import { NETWORK_ERROR, readApiError } from "@/lib/api-error";
import type { Ascent } from "@/lib/data";
import { formatDate, STYLE_LABELS } from "@/lib/format";

// The form and the list share one component: a new or deleted ascent reloads the list
export default function AscentSection({ routeId }: { routeId: number }) {
  const [ascents, setAscents] = useState<Ascent[] | null>(null); // null: loading
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0); // changing it loads the list again
  const router = useRouter();

  // After a write: load the list again, and refresh the page around it (the ascent
  // count of the route). The state of this component is kept.
  function reload() {
    setVersion((v) => v + 1);
    router.refresh();
  }

  useEffect(() => {
    let ignore = false; // true when a newer request replaces this one

    async function load() {
      try {
        const res = await fetch(`/api/routes/${routeId}/ascents`);
        const result = res.ok
          ? { ascents: (await res.json()) as Ascent[], error: null }
          : { ascents: null, error: (await readApiError(res)).error };
        if (ignore) return;
        setAscents(result.ascents);
        setError(result.error);
      } catch {
        if (!ignore) setError(NETWORK_ERROR);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [routeId, version]);

  function retry() {
    setAscents(null);
    setError(null);
    setVersion((v) => v + 1);
  }

  return (
    <>
      <h2 className="mt-10 text-xl font-semibold">Log an ascent</h2>
      <div className="mt-4">
        <AscentForm routeId={routeId} onLogged={reload} />
      </div>

      <h2 className="mt-10 text-xl font-semibold">
        Ascents{ascents && !error && ` (${ascents.length})`}
      </h2>
      <div className="mt-4">
        {error ? (
          <div role="alert" className="flex items-center gap-4">
            <p className={errorClass}>Could not load the ascents. {error}</p>
            <button
              type="button"
              onClick={retry}
              className="text-sm font-medium text-accent hover:underline"
            >
              Try again
            </button>
          </div>
        ) : ascents === null ? (
          <p role="status" className="text-muted">
            Loading the ascents...
          </p>
        ) : ascents.length === 0 ? (
          <p className="text-muted">Nobody has logged this route yet.</p>
        ) : (
          <AscentList ascents={ascents} onDeleted={reload} />
        )}
      </div>
    </>
  );
}

function AscentList({ ascents, onDeleted }: { ascents: Ascent[]; onDeleted: () => void }) {
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
      {ascents.map((ascent) => (
        <li key={ascent.id} className="px-4 py-3">
          <div className="flex items-baseline gap-3">
            <span className="font-medium">{ascent.climberName}</span>
            <span className="text-sm text-accent">{STYLE_LABELS[ascent.style]}</span>
            <span className="ml-auto text-sm text-muted">{formatDate(ascent.date)}</span>
          </div>
          {ascent.comment && <p className="mt-1 text-sm text-muted">{ascent.comment}</p>}
          <ConfirmButton
            label="Delete"
            question="Delete this ascent?"
            url={`/api/ascents/${ascent.id}`}
            onDone={onDeleted}
            className="mt-1"
          />
        </li>
      ))}
    </ul>
  );
}
