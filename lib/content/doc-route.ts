import { DOCS } from "@/prototype/fixtures";
import { CONTENT_DOCS } from "@/content/_generated/content";
import { MERGED_NAV } from "@/lib/codex-nav";
import { findNavBySlug } from "@/lib/nav-util";

/**
 * Whether the doc catch-all route has anything at this path: a content page, a fixture doc, or a nav
 * node (which DocView renders as a labeled stub). Anything else is a real 404, with the 404 status.
 * Before this the route answered every unknown path with HTTP 200 and a "Not found" card, so link
 * checkers passed while links were dead (citrate-core tutorials, owner report 2026-12-20).
 *
 * The answer does not depend on the viewer: a gated or confidential path that exists still gets a
 * 200, and DocView decides per viewer what renders (its "Not found" card for the unentitled), so the
 * status reveals nothing beyond the nav and fixtures that already ship in the public bundle.
 */
export function docRouteExists(path: string): boolean {
  return Boolean(CONTENT_DOCS[path] || DOCS[path] || findNavBySlug(MERGED_NAV, path));
}
