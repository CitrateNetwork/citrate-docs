import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { DocView } from "@/components/doc-view";
import { docDescription } from "@/lib/seo/doc-metadata";
import { PROFILE, guideSchema, safeJson } from "@/lib/seo/guide";
import { docRouteExists } from "@/lib/content/doc-route";
import { published } from "@/lib/content/published";

type Props = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = "/" + (await params).slug.join("/");
  const doc = published(path);
  if (!doc) return { title: { absolute: "Citrate Almanac" }, robots: { index: false, follow: false } };
  const description = docDescription(doc);
  const title = doc.title + " · Citrate Almanac";
  return {
    title: doc.title, description,
    ...(doc.byline && { authors: [{ name: doc.byline, url: PROFILE }] }),
    alternates: { canonical: path, types: { "text/markdown": "/markdown" + path + ".md" } },
    robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
    openGraph: { title, description, url: path, siteName: "Citrate Almanac",
      ...(path === PROFILE ? { type: "profile" as const, firstName: "Larry", lastName: "Klosowski" }
        : { type: "article" as const, modifiedTime: doc.modified, authors: doc.byline ? [doc.byline] : undefined }) },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function DocPage({ params }: Props) {
  const path = "/" + (await params).slug.join("/");
  if (!docRouteExists(path)) notFound();
  const doc = published(path);
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return <>
    {doc && <script type="application/ld+json" nonce={nonce}
      dangerouslySetInnerHTML={{ __html: safeJson(guideSchema(doc)) }} />}
    <DocView slug={path} />
  </>;
}
