import "server-only";
import type { Doc, NavNode } from "@/prototype/fixtures";

const ORIGIN = "https://docs.citrate.ai";
const PUBLIC_KINDS = new Set(["authored", "linked", "transcluded"]);
const SLUG = /^\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/;

// One allowlist for both the index and direct reads. Only the generated client-safe
// documents and their navigation participate. Never fall back to fixtures, the file
// system, authenticated content, or a session when a document cannot be published.
export function publicMarkdownCatalog(docs: Record<string, Doc>, nav: NavNode[]) {
  const pages = new Map<string, { title: string; body: string; canonical: string }>();
  const sections = ["# Citrate Almanac", "Public guides and references in Markdown."];
  for (const group of nav) {
    if (group.kind !== "group" || group.tier !== "public" || group.orgId != null) continue;
    const links: string[] = [];
    for (const node of group.children ?? []) {
      const slug = node.slug;
      if (!slug || !SLUG.test(slug) || !Object.hasOwn(docs, slug)) continue;
      if (node.tier !== "public" || node.orgId != null || (node.kind !== "doc" && node.kind !== "tutorials")) continue;
      const doc = docs[slug];
      if (doc?.slug !== slug || doc.tier !== "public" || doc.orgId !== null || !PUBLIC_KINDS.has(doc.sourceKind)) continue;
      if (doc.embargoUntil != null || doc.disclosureRequired || doc.disclosureId != null) continue;
      if (typeof doc.body !== "string" || !doc.body.trim() || !doc.title?.trim()) continue;

      const path = slug + ".md";
      if (pages.has(path)) continue;
      const title = doc.title.replace(/\s+/g, " ").trim();
      pages.set(path, { title, body: doc.body, canonical: ORIGIN + slug });
      const label = title.replace(/[\\[\]]/g, "\\$&");
      links.push(`- [${label}](${ORIGIN}/markdown${path})`);
    }
    if (links.length) sections.push(`## ${group.title}`, links.join("\n"));
  }
  return { index: sections.join("\n\n") + "\n", pages };
}
