import Link from "next/link";

const navLink =
  "rounded px-1 font-display text-lg font-semibold tracking-wide text-band-ink/80 hover:text-band-ink hover:underline underline-offset-4";

export default function SiteHeader() {
  return (
    <header className="bolt-holes text-band-ink">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-3xl items-end justify-between gap-6 px-5 pt-8 pb-5"
      >
        <Link href="/" className="font-display text-4xl leading-none font-bold tracking-tight">
          Climb Log
        </Link>
        <ul className="flex gap-5">
          <li>
            <Link href="/" className={navLink}>
              Gyms
            </Link>
          </li>
          <li>
            <Link href="/about" className={navLink}>
              About
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
