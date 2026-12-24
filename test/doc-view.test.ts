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
  it("links to the Windows checksum and the Orchard release section", () => {
    const install = readAsGuest("/core/install");
    expect(install).toContain('href="https://www.citrate.ai/checksums/citrate-core-0.6.8-windows-x64.txt"');
    expect(install).not.toContain('href="https://www.citrate.ai/download/get?p=windows"');
    const notes = readAsGuest("/core/releases");
    expect(notes).toContain('href="#orchard-068"');
    expect(notes).toContain('id="orchard-068"');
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
