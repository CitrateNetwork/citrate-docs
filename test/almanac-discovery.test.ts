import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DocView } from "@/components/doc-view";
import { Providers } from "@/components/providers";
import { CONTENT_DOCS } from "@/content/_generated/content";
import { generateMetadata } from "@/app/(app)/[...slug]/page";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { searchDocs } from "@/lib/content/search";
import { catalog, published } from "@/lib/content/published";
import tour from "@/lib/content/core-tour.json";
import { guideSchema, NEWSWEEK, ORIGIN, PROFILE, safeJson } from "@/lib/seo/guide";
import { describe as summarize } from "@/lib/seo/doc-metadata";

const metadata = (path: string) => generateMetadata({ params: Promise.resolve({slug: path.slice(1).split("/")}) });
const render = (slug: string) => renderToStaticMarkup(createElement(Providers, { children: createElement(DocView, { slug }) }));

describe("Almanac publishing boundaries", () => {
  it("lists exactly the eligible catalog plus the three public site pages", () => {
    const urls = sitemap().map(r => r.url);
    expect(urls.sort()).toEqual([ORIGIN + "/", ORIGIN + "/ecosystem", ORIGIN + "/cookies", ...Array.from(catalog.pages.values(), x => x.canonical)].sort());
    expect(new Set(urls).size).toBe(urls.length);
    expect(robots().sitemap).toBe(ORIGIN + "/sitemap.xml");
    expect(urls).toContain(ORIGIN + "/security/ai-governance");
  });

  it("links the Grove's public game and guides from the app directory and text index", () => {
    const apps = render("/start/what-is-citrate");
    for (const path of ["/", "/about/", "/guide/"]) {
      expect(apps).toContain(`href="https://grove.citrate.ai${path}"`);
    }
    expect(readFileSync("public/llms.txt", "utf8")).toContain("](https://grove.citrate.ai/guide/llms.txt)");
  });

  it("applies the same public policy to alternate links, indexing and article data", async () => {
    for (const doc of Object.values(CONTENT_DOCS)) {
      const meta = await metadata(doc.slug);
      if (!published(doc.slug)) {
        expect(meta.robots).toMatchObject({ index: false });
        expect(meta.alternates).toBeUndefined();
        expect(meta.description).toBeUndefined();
        continue;
      }
      expect(meta.alternates?.canonical).toBe(doc.slug);
      expect(meta.alternates?.types?.["text/markdown"]).toBe("/markdown" + doc.slug + ".md");
      expect(meta.description?.length).toBeLessThanOrEqual(155);
      expect(guideSchema(doc).url).toBe(ORIGIN + doc.slug);
    }
    expect((await metadata("/internal/audit")).robots).toMatchObject({ index: false });
    expect(published("/enterprise/dpa")).toBeUndefined();
  });

  it("finds evaluation guides and author credits without returning gated records", () => {
    const docs = Object.values(CONTENT_DOCS);
    expect(searchDocs(docs, "").map(x => x.slug).sort()).toEqual(
      [...catalog.pages.keys()].map(path => path.slice(0, -3)).sort());
    for (const [query, slug] of [
      ["post quantum", "/security/post-quantum"], ["AI governance", "/security/ai-governance"],
      ["government software", "/security/government-software"], ["education", "/security/education"],
      ["Larry Klosowski Newsweek", PROFILE], ["Larry Klosowski agent permissions", "/core/permissions"],
    ]) expect(searchDocs(docs, query).map(d => d.slug), query).toContain(slug);
  });

  it("credits a named contributor only for supported bylines and citations", () => {
    const person = guideSchema(published(PROFILE)!);
    expect(person).toMatchObject({ "@type": "ProfilePage", mainEntity: { name: "Larry Klosowski" } });
    expect(guideSchema(published("/core/permissions")!)).toMatchObject({ author: { name: "Larry Klosowski" } });
    expect(render("/core/permissions")).toContain('href="' + PROFILE + '"');
    expect(guideSchema(published("/core/overview")!)).not.toHaveProperty("citation");
    for (const url of [PROFILE, "/security/education", "/security/government-software"]) {
      expect(render(url)).toContain(NEWSWEEK);
      expect(guideSchema(published(url)!)).toMatchObject({citation: {url: NEWSWEEK, datePublished: "2026-11-11",author: {name: "Larry Klosowski"}}});
    }
  });

  it("does not let prose terminate structured data or leak Markdown into previews", () => {
    const data = { text: "</script><h1>Guide</h1>" };
    expect(safeJson(data)).not.toContain("<");
    expect(JSON.parse(safeJson(data))).toEqual(data);
    expect(summarize("# Title\n\n![photo](/hero.webp)\n\nStart **here** or [install](/core/install).")).toBe("Start here or install.");
  });
});

describe("Core visual coverage", () => {
  it("includes a keyboard-accessible walkthrough or a decision path on each Core guide", () => {
    const pages = Object.keys(CONTENT_DOCS).filter(s => s.startsWith("/core/"));
    expect(pages.length).toBeGreaterThanOrEqual(25);
    for (const slug of pages) {
      const html = render(slug);
      expect(html, slug).toMatch(/class="core-(flow|tour)"/);
      expect(html, slug).toContain('href="/markdown' + slug + '.md"');
      expect(html, slug).not.toContain("autoplay");
    }
    expect(render("/core/overview")).toContain('preload="none"');
    expect(render("/core/getting-started")).toContain("Watch in Core 0.6.8");
  });

  it("uses reviewed 0.6.10 screenshots in current Core guides", () => {
    const dir = "public/images/core/0.6.10";
    const pages = Object.keys(CONTENT_DOCS).filter(s => s.startsWith("/core/"));
    const images = new Set<string>();
    for (const slug of pages) {
      const markdown = readFileSync("content" + slug + ".md", "utf8");
      expect(markdown, slug).not.toContain("](/images/core/0.6.8/");
      for (const match of markdown.matchAll(/!\[[^\]]+\]\(\/images\/core\/0\.6\.10\/([\w-]+\.webp)\)/g)) {
        images.add(match[1]);
        expect(readFileSync(dir + "/" + match[1]).toString("ascii", 8, 12)).toBe("WEBP");
      }
    }
    expect(images.size).toBeGreaterThan(0);
    expect(readdirSync(dir).sort()).toEqual([...images].sort());
  });

  it("publishes only the reviewed WebP and MP4 inventory with working guide destinations", () => {
    const dir = "public/images/core/0.6.8/";
    const img = tour.flatMap(c => c.stills.map(s => s.src + ".webp"));
    expect(img).toHaveLength(36);
    expect(readdirSync(dir).filter(x => !x.startsWith(".")).sort()).toEqual(img.sort());
    expect(readdirSync("public/media/core/0.6.8").filter(x => !x.startsWith(".")).sort()).toEqual(tour.map(c => c.clip).sort());
    for (const c of tour) {
      const [slug, anchor] = c.guide.split("#");
      expect(published(slug), slug).toBeDefined();
      if (anchor) expect(render(slug)).toContain('id="' + anchor + '"');
      expect(c.description.length).toBeGreaterThan(30);
      for (const s of c.stills) {
        expect(s.title.trim()).not.toBe("");
        const file = dir + s.src + ".webp";
        expect(existsSync(file)).toBe(true);
        expect(readFileSync(file).toString("ascii",8,12)).toBe("WEBP");
      }
    }
  });
});
