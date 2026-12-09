// Hand-written validation of the bodies sent to the API: they come from any
// client, so each field is unknown until it is checked.
import { ASCENT_STYLES, GRADES, ROUTE_COLORS, type AscentStyle } from "@/lib/constants";
import type { AscentInput, RouteInput, RoutePatch } from "@/lib/data";

export type FieldErrors = Record<string, string>;

export type Validation<T> = { ok: true; data: T } | { ok: false; fields: FieldErrors };

function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// A real day written "YYYY-MM-DD": "2026-02-30" is refused
function isDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Today in the time zone furthest ahead (UTC+14), so nobody's "today" is refused
function latestDay(): string {
  return new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// One check per field of a route: the error message, or null when the value is valid
const ROUTE_CHECKS = {
  name: (v: string) => (v.length < 2 || v.length > 60 ? "Between 2 and 60 characters" : null),
  grade: (v: string) =>
    GRADES.includes(v) ? null : "A French grade from 4a to 8a, for example 6a+",
  color: (v: string) => (ROUTE_COLORS.includes(v) ? null : `One of: ${ROUTE_COLORS.join(", ")}`),
  wall: (v: string) => (v.length < 2 || v.length > 40 ? "Between 2 and 40 characters" : null),
};
const ROUTE_FIELDS = ["name", "grade", "color", "wall"] as const;

// POST /api/gyms/[slug]/routes: every field is required
export function validateRouteInput(body: unknown): Validation<RouteInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};
  const data = {} as RouteInput;

  for (const key of ROUTE_FIELDS) {
    data[key] = asText(input[key]);
    const error = ROUTE_CHECKS[key](data[key]);
    if (error) fields[key] = error;
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data };
}

// PATCH /api/routes/[id]: only the fields sent are checked and changed.
// { "removed": true } takes the route off the wall, false puts it back.
// fields is empty when the body has nothing to change.
export function validateRoutePatch(body: unknown): Validation<RoutePatch> {
  const input = asObject(body);
  const fields: FieldErrors = {};
  const data: RoutePatch = {};

  for (const key of ROUTE_FIELDS) {
    if (input[key] === undefined) continue;
    const value = asText(input[key]);
    const error = ROUTE_CHECKS[key](value);
    if (error) fields[key] = error;
    else data[key] = value;
  }

  if (input.removed !== undefined) {
    if (typeof input.removed === "boolean") data.removed = input.removed;
    else fields.removed = "true or false";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  if (Object.keys(data).length === 0) return { ok: false, fields: {} };
  return { ok: true, data };
}

// POST /api/routes/[id]/ascents. The comment is optional.
export function validateAscentInput(body: unknown): Validation<AscentInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const climberName = asText(input.climberName);
  if (climberName.length < 2 || climberName.length > 40) {
    fields.climberName = "Between 2 and 40 characters";
  }

  const style = ASCENT_STYLES.find((s) => s === input.style);
  if (!style) fields.style = `One of: ${ASCENT_STYLES.join(", ")}`;

  const date = asText(input.date);
  if (!isDay(date)) fields.date = "A day written YYYY-MM-DD";
  else if (date > latestDay()) fields.date = "The date cannot be in the future";

  const comment = input.comment ?? "";
  if (typeof comment !== "string" || comment.trim().length > 300) {
    fields.comment = "A text of 300 characters or less";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return {
    ok: true,
    data: { climberName, style: style as AscentStyle, date, comment: asText(comment) || null },
  };
}
