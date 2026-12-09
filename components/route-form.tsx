"use client";

import { useState } from "react";
import FieldError, { fieldAria } from "@/components/field-error";
import { buttonClass, errorClass, inputClass, labelClass, textButtonClass } from "@/components/form-styles";
import { NETWORK_ERROR, readApiError } from "@/lib/api-error";
import { GRADES, ROUTE_COLORS } from "@/lib/constants";
import type { Route, RouteInput } from "@/lib/data";

type Props = {
  // POST /api/gyms/[slug]/routes to add a route, PATCH /api/routes/[id] to edit one
  method: "POST" | "PATCH";
  url: string;
  initial?: RouteInput;
  walls: string[]; // suggested in the wall field
  submitLabel: string;
  onSaved: (route: Route) => void;
  onCancel?: () => void;
};

// The form to add a route and to edit one: same fields, same checks of the API
export default function RouteForm({
  method,
  url,
  initial,
  walls,
  submitLabel,
  onSaved,
  onCancel,
}: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [grade, setGrade] = useState(initial?.grade ?? "6a");
  const [color, setColor] = useState(initial?.color ?? ROUTE_COLORS[0]);
  const [wall, setWall] = useState(initial?.wall ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  // 201 or 200: the route as saved by the server goes to onSaved
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, grade, color, wall }),
      });
      if (!res.ok) {
        const body = await readApiError(res);
        setError(body.error);
        setFields(body.fields ?? {});
        return;
      }
      onSaved((await res.json()) as Route);
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setPending(false);
    }
  }

  // noValidate: the checks and the messages are the ones of the API
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          id="name"
          {...fieldAria("name", fields.name)}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
        <FieldError id="name-error" message={fields.name} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="grade" className={labelClass}>
            Grade
          </label>
          <select
            id="grade"
            {...fieldAria("grade", fields.grade)}
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className={inputClass}
          >
            {GRADES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <FieldError id="grade-error" message={fields.grade} />
        </div>
        <div>
          <label htmlFor="color" className={labelClass}>
            Colour
          </label>
          <select
            id="color"
            {...fieldAria("color", fields.color)}
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className={`${inputClass} capitalize`}
          >
            {ROUTE_COLORS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <FieldError id="color-error" message={fields.color} />
        </div>
      </div>

      <div>
        <label htmlFor="wall" className={labelClass}>
          Wall
        </label>
        <input
          id="wall"
          {...fieldAria("wall", fields.wall)}
          required
          list="walls"
          value={wall}
          onChange={(e) => setWall(e.target.value)}
          className={inputClass}
        />
        <datalist id="walls">
          {walls.map((w) => (
            <option key={w} value={w} />
          ))}
        </datalist>
        <FieldError id="wall-error" message={fields.wall} />
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={`${textButtonClass} text-muted`}>
            Cancel
          </button>
        )}
      </div>
      <p role="alert" className={`${errorClass} empty:hidden`}>
        {error}
      </p>
    </form>
  );
}
