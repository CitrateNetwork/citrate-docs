import { CONTENT_DOCS, CONTENT_NAV } from "@/content/_generated/content";
import { publicMarkdownCatalog } from "./public-markdown";

// Indexability and Markdown access use the same positive list.
export const catalog = publicMarkdownCatalog(CONTENT_DOCS, CONTENT_NAV);
export function published(slug: string) {
  return catalog.pages.has(slug + ".md") ? CONTENT_DOCS[slug] : undefined;
}
