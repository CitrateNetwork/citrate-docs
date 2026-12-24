import type { MetadataRoute } from "next";
import { CONTENT_DOCS } from "@/content/_generated/content";
import { catalog } from "@/lib/content/published";
import { ORIGIN } from "@/lib/seo/guide";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = ["/", "/ecosystem", "/cookies"].map(path => ({ url: ORIGIN + path }));
  for (const { canonical } of catalog.pages.values()) {
    const { modified } = CONTENT_DOCS[new URL(canonical).pathname];
    routes.push({ url: canonical, ...(modified && { lastModified: modified }) });
  }
  return routes;
}
