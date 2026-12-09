"use client"; // State and a click handler: it runs in the browser

import { useState } from "react";
import { errorClass } from "@/components/form-styles";
import { NETWORK_ERROR, readApiError } from "@/lib/api-error";

type Props = {
  label: string; // "Delete"
  question: string; // "Delete this ascent?"
  url: string; // the API route that the DELETE goes to
  onDone: () => void;
  className?: string;
};

// A DELETE in two clicks: the first one asks, the second one sends the request.
// 204 has no body: res.json() is only called on an error.
export default function ConfirmButton({ label, question, url, onDone, className }: Props) {
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(url, { method: "DELETE" });
      if (res.status === 204) {
        setAsking(false);
        onDone();
        return;
      }
      setError((await readApiError(res)).error);
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setPending(false);
    }
  }

  const link = "text-sm font-medium hover:underline disabled:opacity-60";

  return (
    <span className={`inline-flex flex-wrap items-center gap-3 ${className ?? ""}`}>
      {asking ? (
        <>
          <span className="text-sm">{question}</span>
          <button type="button" onClick={confirm} disabled={pending} className={`${link} text-red-700 dark:text-red-400`}>
            {pending ? "Deleting..." : `Yes, ${label.toLowerCase()}`}
          </button>
          <button type="button" onClick={() => setAsking(false)} disabled={pending} className={`${link} text-muted`}>
            Cancel
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className={`${link} text-muted`}>
          {label}
        </button>
      )}
      {error && (
        <span role="alert" className={errorClass}>
          {error}
        </span>
      )}
    </span>
  );
}
