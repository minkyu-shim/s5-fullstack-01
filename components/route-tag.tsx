// The tape colours of the holds, with an ink that stays readable on each one
const TAPES: Record<string, { tape: string; ink: string }> = {
  black: { tape: "#232323", ink: "#ffffff" },
  blue: { tape: "#2563eb", ink: "#ffffff" },
  green: { tape: "#16a34a", ink: "#ffffff" },
  orange: { tape: "#f97316", ink: "#1d1d1d" },
  pink: { tape: "#f472b6", ink: "#1d1d1d" },
  purple: { tape: "#7c3aed", ink: "#ffffff" },
  red: { tape: "#dc2626", ink: "#ffffff" },
  white: { tape: "#ffffff", ink: "#1d1d1d" },
  yellow: { tape: "#facc15", ink: "#1d1d1d" },
};

const FALLBACK = { tape: "#9ca3af", ink: "#1d1d1d" };

export function tapeColor(color: string): string {
  return (TAPES[color] ?? FALLBACK).tape;
}

// The grade on a strip of tape of the route's colour, as at the start hold
export default function RouteTag({
  grade,
  color,
  size = "md",
}: {
  grade: string;
  color: string;
  size?: "sm" | "md" | "lg";
}) {
  const { tape, ink } = TAPES[color] ?? FALLBACK;
  return (
    <span
      className={`tape ${{ sm: "text-xl", md: "text-2xl", lg: "text-4xl" }[size]}`}
      style={{ "--tape": tape, "--tape-ink": ink } as React.CSSProperties}
      title={`${grade}, ${color} holds`}
    >
      <span>{grade}</span>
    </span>
  );
}
