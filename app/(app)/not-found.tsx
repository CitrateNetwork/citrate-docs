import Link from "next/link";

/** The 404 page for an unknown docs path (served with HTTP 404 by notFound()). */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="rounded-2xl border bg-[var(--color-panel)] p-6">
        <div className="mb-2 text-2xl">404</div>
        <h1 className="font-display mb-1 text-xl font-semibold">Not found</h1>
        <p className="text-sm text-[var(--color-muted)]">
          There is no page at this address. Start from the <Link href="/">Almanac home</Link> or use search.
        </p>
      </div>
    </div>
  );
}
