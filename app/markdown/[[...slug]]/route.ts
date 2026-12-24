import { catalog } from "@/lib/content/published";

const { index, pages } = catalog;

function markdown(text: string, canonical: string) {
  return new Response(text, { headers: {
    "content-type": "text/markdown; charset=utf-8",
    "cache-control": "public, max-age=0, must-revalidate",
    link: `<${canonical}>; rel="canonical"`,
  } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  if (slug === undefined) return markdown(index, "https://docs.citrate.ai/markdown");
  const page = slug.every(part => part && !part.includes("/")) && pages.get("/" + slug.join("/"));
  if (!page) return new Response("Not found\n", { status: 404, headers: { "cache-control": "no-store" } });

  // Keep the generated Markdown intact, including code samples, tables, and asset URLs.
  return markdown(`# ${page.title}\n\n[Read in the Almanac](${page.canonical})\n\n${page.body.trim()}\n`, page.canonical);
}
