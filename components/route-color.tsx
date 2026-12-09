import { tapeColor } from "@/components/route-tag";

// A hold of the route's colour. The name of the colour is for screen readers.
export default function RouteColor({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <span
      className="hold"
      style={{ width: size, height: size, background: tapeColor(color) }}
      title={`${color} holds`}
      role="img"
      aria-label={`${color} holds`}
    />
  );
}
