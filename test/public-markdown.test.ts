import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONTENT_DOCS, CONTENT_NAV } from "@/content/_generated/content";
import { publicMarkdownCatalog } from "@/lib/content/public-markdown";
import { GET } from "@/app/markdown/[[...slug]]/route";
import type { Doc } from "@/prototype/fixtures";

const origin = "https://docs.citrate.ai";
const read = (slug?: string[]) =>
  GET(new Request("https://preview.invalid/markdown", { headers: { "x-codex-ack": "yes" } }),
    { params: Promise.resolve({ slug }) });

describe("public Markdown discovery and retrieval", () => {
  it("lists public guides in navigation order and serves every indexed document verbatim", async () => {
    const result = await read();
    expect(result.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    const index = await result.text();
    expect(index).toMatch(/^# Citrate Almanac\n/);
    expect(index.indexOf("## Start here")).toBeLessThan(index.indexOf("## Citrate Core"));
    const paths = [...index.matchAll(/\]\(https:\/\/docs\.citrate\.ai\/markdown(\/[^)]+)\.md\)/g)].map(m => m[1]);
    const eligible = Object.values(CONTENT_DOCS)
      .filter(d => d.tier === "public" && d.sourceKind !== "gated" && !d.orgId && !d.embargoUntil &&
        !d.disclosureRequired && !d.disclosureId && d.body?.trim());
    expect(paths).toContain("/core/getting-started");
    expect(paths.some(path => path.includes("/tutorials/"))).toBe(true);
    expect([...paths].sort()).toEqual(eligible.map(d => d.slug).sort());
    for (const path of paths) {
      const doc = CONTENT_DOCS[path];
      const page = await read((path + ".md").slice(1).split("/"));
      expect(page.status, path).toBe(200);
      expect(page.headers.get("link")).toBe(`<${origin}${path}>; rel="canonical"`);
      expect(page.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      const text = await page.text();
      expect(text.startsWith("# " + doc.title + "\n")).toBe(true);
      expect(text.endsWith(doc.body!.trim() + "\n")).toBe(true);
    }
  });

  it("keeps the curated llms.txt guide links on the published index", async () => {
    const llms = readFileSync("public/llms.txt", "utf8");
    const index = await (await read()).text();
    expect(llms).toContain(`](${origin}/markdown)`);
    expect(llms).toContain("## Citrate Core 0.6.10 alpha");
    for (const page of ["releases", "updates", "install", "groups", "membership", "run-a-node"]) {
      expect(llms).toContain(`](${origin}/markdown/core/${page}.md)`);
    }
    for (const match of llms.matchAll(/\]\((https:\/\/docs\.citrate\.ai\/markdown\/[^#)]+)(?:#[^)]+)?\)/g)) {
      expect(index).toContain(`](${match[1]})`);
    }
  });

  it("gives gated, fixture-only, malformed and unknown paths identical uncached 404s", async () => {
    for (const slug of [
      ["enterprise", "dpa.md"], ["internal", "audit.md"], ["core", "not-a-doc.md"],
      ["core", "getting-started"], ["core/getting-started.md"], ["..", "core", "getting-started.md"],
      ["__proto__.md"], ["core", "%2e%2e", "install.md"],
    ]) {
      const result = await read(slug);
      expect(result.status).toBe(404);
      expect(result.headers.get("cache-control")).toBe("no-store");
      expect(result.headers.has("link")).toBe(false);
      expect(await result.text()).toBe("Not found\n");
    }
  });

  it("checks every gate before reading a body or exposing its title", () => {
    const key = "/core/overview";
    const base = CONTENT_DOCS[key];
    for (const patch of [
      { tier: "academic" }, { tier: "commercial" }, { tier: "confidential" }, { tier: undefined },
      { tier: "other" }, { sourceKind: "gated" }, { sourceKind: "other" }, { orgId: "team" },
      { embargoUntil: 1 }, { disclosureRequired: true }, { disclosureId: "ack" }, { slug: "/other" },
    ]) {
      const restricted = {
        ...base, ...patch, title: "Restricted title",
        get body(): never { throw new Error("Read before eligibility check"); },
      } as Doc;
      const { index, pages } = publicMarkdownCatalog({ [key]: restricted }, CONTENT_NAV);
      expect(pages.size).toBe(0);
      expect(index).not.toContain("Restricted title");
      expect(index).not.toContain(key);
    }
  });

  it("requires explicit public source tiers for every listed document", () => {
    const sources = new Set<string>();
    for (const file of readdirSync("content", { recursive: true, encoding: "utf8" })) {
      if (!file.endsWith(".md")) continue;
      const [front] = readFileSync("content/" + file, "utf8").split(/\r?\n---\r?\n/);
      const slug = /^codex_slug:\s*(\S+)/m.exec(front)?.[1];
      if (!slug || CONTENT_DOCS[slug]?.tier !== "public") continue;
      expect(front, file).toMatch(/^tier: public\s*$/m);
      sources.add(slug);
    }
    for (const doc of Object.values(CONTENT_DOCS)) {
      if (doc.tier === "public") expect(sources.has(doc.slug), doc.slug).toBe(true);
    }
  });
});
