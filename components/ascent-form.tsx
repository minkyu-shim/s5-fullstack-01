"use client";

import { useState } from "react";
import FieldError, { fieldAria } from "@/components/field-error";
import { buttonClass, errorClass, inputClass, labelClass } from "@/components/form-styles";
import { NETWORK_ERROR, readApiError } from "@/lib/api-error";
import { ASCENT_STYLES, type AscentStyle } from "@/lib/constants";
import { STYLE_LABELS } from "@/lib/format";

type Props = {
  routeId: number;
  onLogged: () => void;
};

export default function AscentForm({ routeId, onLogged }: Props) {
  const [climberName, setClimberName] = useState("");
  const [style, setStyle] = useState<AscentStyle>("REDPOINT");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  // POST /api/routes/[id]/ascents. On 201, the parent reloads the list.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFields({});
    setSaved(false);
    try {
      const res = await fetch(`/api/routes/${routeId}/ascents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ climberName, style, date, comment }),
      });
      if (!res.ok) {
        const body = await readApiError(res);
        setError(body.error);
        setFields(body.fields ?? {});
        return;
      }
      setComment("");
      setSaved(true);
      onLogged();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setPending(false);
    }
  }

  // noValidate: the checks and the messages are the ones of the API
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded border border-border bg-card p-5 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="climberName" className={labelClass}>
            Your name
          </label>
          <input
            id="climberName"
            required
            value={climberName}
            onChange={(e) => setClimberName(e.target.value)}
            className={inputClass}
            {...fieldAria("climberName", fields.climberName)}
          />
          <FieldError id="climberName-error" message={fields.climberName} />
        </div>
        <div>
          <label htmlFor="date" className={labelClass}>
            Date
          </label>
          <input
            id="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            suppressHydrationWarning
            className={inputClass}
            {...fieldAria("date", fields.date)}
          />
          <FieldError id="date-error" message={fields.date} />
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>Style</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ASCENT_STYLES.map((s) => (
            <label
              key={s}
              className="cursor-pointer rounded border border-border bg-background px-3 py-1.5 font-display text-lg leading-none font-semibold tracking-wide has-checked:border-accent has-checked:bg-accent has-checked:text-accent-ink has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="style"
                value={s}
                checked={style === s}
                onChange={() => setStyle(s)}
                className="sr-only"
              />
              {STYLE_LABELS[s]}
            </label>
          ))}
        </div>
        <FieldError id="style-error" message={fields.style} />
      </fieldset>

      <div>
        <label htmlFor="comment" className={labelClass}>
          Comment (optional)
        </label>
        <textarea
          id="comment"
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className={inputClass}
          {...fieldAria("comment", fields.comment)}
        />
        <FieldError id="comment-error" message={fields.comment} />
      </div>

      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : "Log ascent"}
      </button>
      <p role="alert" className={`${errorClass} empty:hidden`}>
        {error}
      </p>
      <p role="status" className="text-sm text-muted empty:hidden">
        {saved && "Ascent logged."}
      </p>
    </form>
  );
}
