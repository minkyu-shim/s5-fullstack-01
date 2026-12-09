"use client"; // State and effects: the ascents are read from the API in the browser

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AscentForm from "@/components/ascent-form";
import ConfirmButton from "@/components/confirm-button";
import { errorClass, h2Class, textButtonClass } from "@/components/form-styles";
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
      <h2 className={`mt-12 ${h2Class}`}>Log an ascent</h2>
      <div className="mt-4">
        <AscentForm routeId={routeId} onLogged={reload} />
      </div>

      <h2 className={`mt-12 border-b-2 border-foreground pb-2 ${h2Class}`}>
        Logbook{" "}
        {ascents && !error && (
          <span className="font-sans text-base font-medium text-muted">
            {ascents.length} {ascents.length === 1 ? "ascent" : "ascents"}
          </span>
        )}
      </h2>
      <div className="mt-4">
        {error ? (
          <div role="alert" className="flex items-center gap-4">
            <p className={errorClass}>Could not load the ascents. {error}</p>
            <button
              type="button"
              onClick={retry}
              className={textButtonClass}
            >
              Try again
            </button>
          </div>
        ) : ascents === null ? (
          <p role="status" className="text-muted">
            Loading the ascents...
          </p>
        ) : ascents.length === 0 ? (
          <p className="text-muted">Nobody has logged this route yet. Climbed it? Log it above.</p>
        ) : (
          <AscentList ascents={ascents} onDeleted={reload} />
        )}
      </div>
    </>
  );
}

// The style of an ascent, from the cleanest to an attempt
const STYLE_MARKS: Record<Ascent["style"], string> = {
  FLASH: "bg-accent text-accent-ink border-accent",
  REDPOINT: "border-foreground text-foreground",
  ATTEMPT: "border-dashed border-muted text-muted",
};

function AscentList({ ascents, onDeleted }: { ascents: Ascent[]; onDeleted: () => void }) {
  return (
    <ul className="divide-y divide-border">
      {ascents.map((ascent) => (
        <li key={ascent.id} className="py-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-lg font-semibold">{ascent.climberName}</span>
            <span
              className={`rounded border px-2 font-display text-base leading-snug font-semibold tracking-wide ${STYLE_MARKS[ascent.style]}`}
            >
              {STYLE_LABELS[ascent.style]}
            </span>
            <span className="ml-auto text-sm text-muted">{formatDate(ascent.date)}</span>
          </div>
          {ascent.comment && <p className="mt-1 max-w-prose">{ascent.comment}</p>}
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
