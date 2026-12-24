import Link from "next/link";

/** The 404 page for an unknown docs path (served with HTTP 404 by notFound()). */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="rounded-2xl border bg-[var(--color-panel)] p-6">
        <div className="mb-2 text-2xl">404</div>
        <h1 className="font-display mb-3 text-2xl font-semibold">Page not found</h1>
        <nav aria-label="Find a guide" className="flex flex-wrap gap-x-6 text-sm">
          <Link className="py-2 underline underline-offset-4" href="/search">Search the Almanac</Link>
          <Link className="py-2 underline underline-offset-4" href="/">Almanac home</Link>
        </nav>
      </div>
    </div>
  );
}
