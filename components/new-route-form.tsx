"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FieldError, { fieldAria } from "@/components/field-error";
import { buttonClass, errorClass, inputClass, labelClass } from "@/components/form-styles";
import { NETWORK_ERROR, readApiError } from "@/lib/api-error";
import { GRADES, ROUTE_COLORS } from "@/lib/constants";
import type { Route } from "@/lib/data";

type Props = {
  gymSlug: string;
  walls: string[];
};

export default function NewRouteForm({ gymSlug, walls }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("6a");
  const [color, setColor] = useState(ROUTE_COLORS[0]);
  const [wall, setWall] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  // POST /api/gyms/[slug]/routes. On 201, go to the page of the new route.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch(`/api/gyms/${gymSlug}/routes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, grade, color, wall }),
      });
      if (!res.ok) {
        const body = await readApiError(res);
        setError(body.error);
        setFields(body.fields ?? {});
        return;
      }
      const route: Route = await res.json();
      router.push(`/routes/${route.id}`);
      // The browser may keep the old gym page in its cache: ask for it again
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setPending(false);
    }
  }

  // noValidate: the checks and the messages are the ones of the API
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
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

      <div className="grid grid-cols-2 gap-4">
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

      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : "Add route"}
      </button>
      <p role="alert" className={errorClass}>
        {error}
      </p>
    </form>
  );
}
