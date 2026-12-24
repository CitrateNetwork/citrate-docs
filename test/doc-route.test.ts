import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { docRouteExists } from "@/lib/content/doc-route";
import { CONTENT_DOCS } from "@/content/_generated/content";
import { DOCS } from "@/prototype/fixtures";
import { MERGED_NAV } from "@/lib/codex-nav";
import { flattenNav } from "@/lib/nav-util";

// citrate-core's tutorial rows linked to /tutorials/<x> and /sdk/<x>; this route answered each with
// HTTP 200 and a "Not found" card, so no link check noticed (owner report 2026-12-20).
describe("docRouteExists: what the doc catch-all serves with 200", () => {
  it("is true for content pages, fixture docs and nav nodes", () => {
    expect(docRouteExists("/core/run-a-node")).toBe(true);
    expect(docRouteExists("/sdks/js")).toBe(true);
    expect(docRouteExists("/internal/audit")).toBe(true); // a gated fixture: DocView gates it per viewer
    // Every node of the merged sidebar resolves (DocView renders an unauthored one as a labeled stub).
    for (const n of flattenNav(MERGED_NAV)) if (n.slug && !/^\/(sandboxes|admin)(\/|$)/.test(n.slug)) expect(docRouteExists(n.slug), n.slug).toBe(true);
  });
  it("is false for the paths the core tutorials pointed at, and other made-up paths", () => {
    for (const p of ["/tutorials/first-validator", "/tutorials/mcp-claude", "/tutorials/claims", "/tutorials/x402", "/sdk/js", "/no/such/page"]) {
      expect(docRouteExists(p)).toBe(false);
    }
  });
});

/** Every content/**.md file (generated folders included), read from disk. */
function markdown(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...markdown(p));
    else if (name.endsWith(".md")) out.push(p);
  }
  return out;
}

describe("internal links in content/ resolve", () => {
  // Slugs from the sources' own frontmatter, so a page added on this branch counts before the
  // generated index is rebuilt.
  const files = markdown("content");
  const slugs = new Set<string>(["/", "/ecosystem", "/markdown", "/cookies", "/search", "/settings", "/sandboxes", "/admin"]);
  for (const f of files) {
    const m = /^codex_slug:\s*(\S+)/m.exec(readFileSync(f, "utf8"));
    if (m) slugs.add(m[1]);
  }
  for (const k of Object.keys(DOCS)) slugs.add(k);
  for (const n of flattenNav(MERGED_NAV)) if (n.slug) slugs.add(n.slug);

  it("ships the nested tutorials and keeps editorial screenshot requests out of guides", () => {
    expect(CONTENT_DOCS["/core/getting-started"].body).toContain("After onboarding");
    expect(Object.keys(CONTENT_DOCS).some(key => key.startsWith("/start/tutorials/"))).toBe(true);
    for (const page of Object.values(CONTENT_DOCS)) {
      expect(page.body ?? "", page.slug).not.toMatch(/Screenshot pending|SHOTS lane/);
    }
  });

  const resolves = (target: string) =>
    slugs.has(target) || target.startsWith("/sandboxes/") || target.startsWith("/admin/") || existsSync(join("public", target));

  it("every [text](/path) link names a page, an app route or a public file", () => {
    const bad: string[] = [];
    for (const f of files) {
      for (const m of readFileSync(f, "utf8").matchAll(/\]\((\/[^)\s#?]*)/g)) {
        const t = m[1].replace(/(.)\/+$/, "$1");
        if (!resolves(t)) bad.push(`${f}: ${t}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
