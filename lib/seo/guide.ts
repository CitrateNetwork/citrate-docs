import type { Doc } from "@/prototype/fixtures";
import { docDescription } from "./doc-metadata";

export const ORIGIN = "https://docs.citrate.ai";
export const PROFILE = "/authors/larry-klosowski";
export const NEWSWEEK = "https://www.newsweek.com/us-should-make-it-easier-hospitals-universities-help-build-ai-12698666";
const PERSON = {
  "@type": "Person", "@id": ORIGIN + PROFILE + "#person",
  name: "Larry Klosowski", url: ORIGIN + PROFILE, jobTitle: "Founder and Architect",
  worksFor: { "@id": ORIGIN + "/#org" },
};
const PUBLISHER = { "@type": "Organization", "@id": ORIGIN + "/#org", name: "Citrate Network", url: "https://www.citrate.ai" };
const OPINION = {
  "@type": "OpinionNewsArticle", "@id": NEWSWEEK, url: NEWSWEEK,
  headline: "US Should Help Hospitals and Universities Build AI | Opinion",
  datePublished: "2026-11-11", author: PERSON,
  publisher: { "@type": "NewsMediaOrganization", name: "Newsweek", url: "https://www.newsweek.com" },
};

export function guideSchema(doc: Doc) {
  const url = ORIGIN + doc.slug;
  const common = {
    "@context": "https://schema.org",
    "@id": url + "#page", url, inLanguage: "en", name: doc.title,
    description: docDescription(doc), isPartOf: { "@id": ORIGIN + "/#site" },
    ...(doc.modified && { dateModified: doc.modified }),
    publisher: PUBLISHER,
    ...(doc.body?.includes("](" + NEWSWEEK + ")") && { citation: OPINION }),
  };
  if (doc.slug === PROFILE) return { ...common, "@type": "ProfilePage", mainEntity: PERSON };
  const images = Array.from(doc.body!.matchAll(/!\[[^\]]*\]\((\/images\/core\/0\.6\.8\/[a-z0-9-]+\.webp)\)/g), m => ORIGIN + m[1]);
  return {
    ...common, "@type": "TechArticle", headline: doc.title, mainEntityOfPage: url,
    author: doc.byline === PERSON.name ? PERSON : PUBLISHER,
    ...(images.length && { image: images }),
  };
}

export function safeJson(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
