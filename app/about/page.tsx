import type { Metadata } from "next";
import { h1Class, h2Class } from "@/components/form-styles";
import RouteTag from "@/components/route-tag";
import { GRADES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description: "What Climb Log is, and how grades and ascent styles work.",
};

const STYLES = [
  {
    name: "Flash",
    text: "You climbed the route from start to top on your first try, without falling.",
  },
  {
    name: "Redpoint",
    text: "You climbed the route without falling, after one or more earlier tries.",
  },
  {
    name: "Attempt",
    text: "You tried the route but did not reach the top yet. It is still your project.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-2xl">
      <h1 className={h1Class}>About Climb Log</h1>
      <p className="mt-5">
        Climb Log lists the routes currently set on each wall of indoor
        climbing gyms, so you can see what is new, pick your next project and
        keep track of what you have climbed. There is no account: you enter
        your name when you log an ascent.
      </p>

      <h2 className={`mt-12 ${h2Class}`}>Grades</h2>
      <p className="mt-2">
        Routes use the French scale. The number gives the main level, the
        letter (a, b, c) splits it into three steps, and a + makes it slightly
        harder. From easiest to hardest:
      </p>
      <ol aria-label="Grades, from easiest to hardest" className="mt-5 flex flex-wrap gap-x-2 gap-y-3">
        {GRADES.map((grade) => (
          <li key={grade}>
            <RouteTag grade={grade} color="white" size="sm" />
          </li>
        ))}
      </ol>
      <p className="mt-3">
        The tape at the start hold of each route has the colour of its holds,
        and its grade written on it. Climb Log shows them the same way.
      </p>

      <h2 className={`mt-12 ${h2Class}`}>Ascent styles</h2>
      <dl className="mt-4 space-y-4">
        {STYLES.map((style) => (
          <div key={style.name}>
            <dt className="font-display text-xl font-semibold">{style.name}</dt>
            <dd>{style.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
