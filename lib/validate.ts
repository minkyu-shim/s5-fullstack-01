// Hand-written validation of the bodies sent to the API: they come from any
// client, so each field is unknown until it is checked.
import { ASCENT_STYLES, GRADES, ROUTE_COLORS, type AscentStyle } from "@/lib/constants";
import type { AscentInput, RouteInput } from "@/lib/data";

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

// POST /api/gyms/[slug]/routes
export function validateRouteInput(body: unknown): Validation<RouteInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const name = asText(input.name);
  if (name.length < 2 || name.length > 60) fields.name = "Between 2 and 60 characters";

  const grade = asText(input.grade);
  if (!GRADES.includes(grade)) fields.grade = "A French grade from 4a to 8a, for example 6a+";

  const color = asText(input.color);
  if (!ROUTE_COLORS.includes(color)) fields.color = `One of: ${ROUTE_COLORS.join(", ")}`;

  const wall = asText(input.wall);
  if (wall.length < 2 || wall.length > 40) fields.wall = "Between 2 and 40 characters";

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { name, grade, color, wall } };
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
