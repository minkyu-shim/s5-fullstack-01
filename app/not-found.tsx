import Link from "next/link";
import { buttonClass, h1Class } from "@/components/form-styles";

export default function NotFound() {
  return (
    <div className="py-10">
      <h1 className={h1Class}>Off the wall</h1>
      <p className="mt-4 max-w-md text-muted">
        This gym or route does not exist. It may have been deleted, or the link has a typo.
      </p>
      <Link href="/" className={`mt-8 inline-block ${buttonClass}`}>
        See all gyms
      </Link>
    </div>
  );
}
