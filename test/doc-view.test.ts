import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DocView } from "@/components/doc-view";
import { Providers } from "@/components/providers";
import { CONTENT_DOCS } from "@/content/_generated/content";

function readAsGuest(slug: string) {
  return renderToStaticMarkup(createElement(Providers, { children: createElement(DocView, { slug }) }));
}

describe("Almanac reader", () => {
  it("includes the released Windows checksum and preserves the historical release links", () => {
    const install = readAsGuest("/core/install");
    expect(install).toMatch(/Core 0\.6\.10 Windows x64 SHA-256<\/p>\s*<p><code[^>]*>[a-f0-9]{64}<\/code>/);
    expect(install).not.toContain('href="https://www.citrate.ai/download/get?p=windows"');
    const notes = readAsGuest("/core/releases");
    expect(install).not.toContain("citrate-core-0.6.8-windows-x64.txt");
    expect(notes).toContain('href="#orchard-069"');
    expect(notes).toContain('id="orchard-069"');
    expect(notes.indexOf('id="orchard-069"')).toBeLessThan(notes.indexOf('id="orchard-068"'));
    expect(notes).toContain('href="#orchard-068"');
    expect(notes).toContain('id="orchard-068"');
    expect(notes.slice(notes.indexOf('id="orchard-068"'))).toContain(
      'href="https://www.citrate.ai/checksums/citrate-core-0.6.8-windows-x64.txt"',
    );
  });

  it("shows 0.6.10 before 0.6.9 with working guide links and separate mint review and confirmation steps", () => {
    const notes = readAsGuest("/core/releases");
    const start = notes.indexOf('id="orchard-0610"');
    const end = notes.indexOf('id="orchard-069"');
    expect(notes).toContain('href="#orchard-0610"');
    expect(start).toBeGreaterThanOrEqual(0);
    expect(start).toBeLessThan(end);
    const update = notes.slice(start, end);
    for (const label of ["Gallery", "Image setup", "Review home mint", "Check mint status", "Checking network readings"]) {
      expect(update).toContain(label);
    }
    for (const [slug, id] of [
      ["/core/groups", "run-a-conversation"],
      ["/core/membership", "finish-node-setup"],
      ["/core/run-a-node", "check-sync"],
    ]) {
      expect(update).toContain(`href="${slug}#${id}"`);
      expect(readAsGuest(slug)).toContain(`id="${id}"`);
    }
  });

  it("links each 0.6.9 task to a public guide with a matching heading", () => {
    const notes = readAsGuest("/core/releases");
    for (const [slug, id] of [
      ["/core/groups", "run-a-conversation"],
      ["/core/groups", "ask-hermes-in-a-group"],
      ["/core/membership", "get-your-member-token"],
      ["/core/run-a-node", "check-production"],
      ["/core/install", "windows"],
    ]) {
      expect(notes).toContain(`href="${slug}#${id}"`);
      expect(readAsGuest(slug)).toContain(`id="${id}"`);
    }
    for (const page of ["/core/overview", "/core/updates", "/security/posture"]) {
      expect(readAsGuest(page)).toContain('href="/core/releases#orchard-0610"');
    }
  });

  it("distinguishes a public question from a private reply and enrollment from production", () => {
    const groups = readAsGuest("/core/groups");
    expect(groups).toContain("Everyone in the group can read your question");
    expect(groups).toContain("Review to share");
    const node = readAsGuest("/core/run-a-node");
    for (const label of ["Enrollment", "Production mode", "Recent blocks", "Last production check"]) {
      expect(node).toContain(label);
    }
    expect(readAsGuest("/core/membership")).toContain("Check pending mint");
  });

  it("gives hidden and unknown guides identical recovery links without echoing the path", () => {
    const missing = readAsGuest("/missing/opaque-path");
    expect(readAsGuest("/internal/audit")).toBe(missing);
    expect(missing).toContain("Page not found");
    expect(missing).toContain('href="/search"');
    expect(missing).toContain('href="/"');
    expect(missing).not.toMatch(/opaque-path|confidential|internal|DOCS-CODEX/i);
  });

  it("keeps the reading order within the current section", () => {
    const footer = readAsGuest("/core/install").split("<footer")[1];
    expect(footer).toContain('aria-label="More in this section"');
    expect(footer).toMatch(/href="\/core\/overview".*Previous.*href="\/core\/updates".*Next/s);
    const first = readAsGuest("/core/overview").split("<footer")[1];
    expect(first).not.toContain("Previous");
    expect(first).toContain('href="/core/install"');
  });

  it("keeps source details below the article and the contents available on narrow screens", () => {
    const page = readAsGuest("/core/install");
    const header = page.split("</header>")[0];
    expect(header).toContain('aria-label="Breadcrumb"');
    expect(header).toContain('href="#what-you-need"');
    expect(page).toContain('id="what-you-need"');
    expect(header).not.toMatch(/<select|Source revision|>Sources</);
    const footer = page.split("<footer")[1];
    expect(footer).toContain(">Sources</summary>");
    expect(footer).toContain(CONTENT_DOCS["/core/install"].syncedSha!.slice(0, 8));
  });
});
