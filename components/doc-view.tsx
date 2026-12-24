"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { Doc, filterNav, mockApi } from "@/prototype/fixtures";
import { CONTENT_DOCS } from "@/content/_generated/content";
import { MERGED_NAV } from "@/lib/codex-nav";
import { useViewer } from "./providers";
import { CoreWalkthrough } from "./core-walkthrough";
import { Markdown } from "@/lib/md";
import { TierChip } from "./tier-chip";
import { GateCard } from "./gate-card";
import { DisclosureModal } from "./disclosure-modal";
import { Icon } from "./icons";
import { cn } from "@/lib/cn";
import { FreshnessBadge } from "./freshness-badge";
import { TestnetResetNotice } from "./testnet-reset-notice";
import { showsTestnetResetNotice } from "@/lib/testnet-reset";

/** The tier-aware document reader — renders every DocResponse state (DESIGN_BRIEF §7, §15). */
export function DocView({ slug }: { slug: string }) {
  const { session, viewerId } = useViewer();
  const [ackTick, setAckTick] = useState(0);

  const nav = useMemo(() => filterNav(MERGED_NAV, session, Date.now()), [session]); // DOC-B-005: real clock
  // Content-pipeline docs (content/**) take precedence; fixtures cover the demo-only states.
  const contentDoc = CONTENT_DOCS[slug];
  const res = useMemo(
    // DOC-B-005: evaluate the gate against the real clock so expired grants collapse to their base tier.
    () =>
      contentDoc
        ? mockApi.evaluateDoc(session, contentDoc, Date.now())
        : mockApi.getDoc(session, slug, Date.now()),
    [session, slug, ackTick, contentDoc]
  );
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _bust = viewerId; // re-resolve when the viewer switches

  if (res.kind === "gate") return <Shell><GateCard gate={res.gate} /></Shell>;

  if (res.kind === "embargo") {
    return (
      <Shell>
        <Card>
          <div className="mb-2 text-[var(--color-muted)]"><Icon name="clock" size={24} /></div>
          <h1 className="font-display mb-1 text-xl font-semibold">{res.title}</h1>
          <p className="text-sm text-[var(--color-muted)]">
            Available on <strong>{fmt(res.until)}</strong>.
          </p>
        </Card>
      </Shell>
    );
  }

  if (res.kind === "disclosure_required") {
    const disclosure = mockApi.getDisclosure(res.disclosureId);
    return (
      <Shell>
        <Card>
          <div className="mb-2 text-[var(--color-amber)]"><Icon name="lock" size={24} /></div>
          <h1 className="font-display mb-1 text-xl font-semibold">{res.doc.title}</h1>
          <p className="text-sm text-[var(--color-muted)]">Review and acknowledge the disclosure to open this document.</p>
        </Card>
        {disclosure && (
          <DisclosureModal
            disclosure={disclosure}
            onCancel={() => history.back()}
            onAck={() => {
              mockApi.ackDisclosure(session, res.disclosureId);
              setAckTick((t) => t + 1);
            }}
          />
        )}
      </Shell>
    );
  }

  // Give unknown and hidden pages the same recovery paths, without echoing the request.
  if (res.kind === "not_found") return <MissingGuide />;

  // kind === "doc"
  const doc = res.doc;
  const confidential = doc.tier === "confidential";
  const gated = doc.sourceKind === "gated" || doc.tier !== "public";
  if (!gated && !doc.body?.trim()) return <MissingGuide />;
  const section = nav.find((group) => group.children?.some((child) => child.slug === slug));
  // Only suggest complete public guides, in the same order as the visible sidebar.
  // A locked link can appear in the sidebar without being readable.
  const guides = (section?.children ?? []).flatMap(({ slug: path }) => {
    const page = path && CONTENT_DOCS[path];
    return page && page.tier === "public" && page.body && !page.orgId &&
      !page.disclosureRequired && !page.embargoUntil && page.sourceKind !== "gated" ? [page] : [];
  });
  const index = guides.findIndex((page) => page.slug === slug);
  const previous = index > 0 ? guides[index - 1] : undefined;
  const next = index >= 0 ? guides[index + 1] : undefined;
  const chapters = doc.toc?.filter((item) => item.depth === 2) ?? [];
  const reading = doc.readingTimeMin ?? (doc.body ? Math.max(1, Math.ceil(doc.body.split(/\s+/).length / 220)) : null);
  const chapterLinks = chapters.map(({ text, anchor }, i) => (
    <a href={"#" + anchor} key={anchor + i}>{text.replace(/[*`]/g, "")}</a>
  ));
  return (
    <div className="reader-grid">
    <Shell className="reader-page">
      {showsTestnetResetNotice(slug) && <TestnetResetNotice />}
      {confidential && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-amber)_45%,transparent)] bg-[color-mix(in_oklab,var(--color-amber)_8%,transparent)] px-3 py-2 text-xs text-[var(--color-amber)]">
          <Icon name="lock" size={13} /> Access to this confidential document is logged.
        </div>
      )}
      <header className="reader-head">
        <nav aria-label="Breadcrumb">
          <Link href="/">Almanac</Link>
          {section && <>
            <Icon name="chevRight" size={14} />
            {index > 0 ? <Link href={guides[0].slug}>{section.title}</Link> : <span>{section.title}</span>}
          </>}
        </nav>
        <h1>{doc.title}</h1>
        <div>
          {doc.tier !== "public" && <TierChip tier={doc.tier} />}
          {reading && <span>{reading} min read</span>}
          {!gated && doc.byline && <Link className="reader-credit" href="/authors/larry-klosowski">{doc.byline}</Link>}
          {!gated && index >= 0 && <a className="reader-source" href={"/markdown" + slug + ".md"} type="text/markdown">View Markdown</a>}
          {doc.currentVersion && <span>Version {doc.currentVersion}</span>}
          {chapters.length > 0 && (
            <details key={slug} className="basis-full min-[1161px]:hidden">
              <summary className="font-medium text-[var(--accent-text)]">On this page</summary>
              <nav aria-label="On this page" className="mt-2 grid text-sm [&_a]:py-2 [&_a:hover]:underline">
                {chapterLinks}
              </nav>
            </details>
          )}
        </div>
      </header>
      {!gated && slug.startsWith("/core/") && index >= 0 && <CoreWalkthrough key={slug} slug={slug} />}
      {doc.body != null
        ? <Markdown source={doc.body} />
        : <GatedBody key={JSON.stringify([doc.slug, viewerId])} doc={doc} viewerId={viewerId} />}
      <footer className="mt-12 border-t border-[var(--border-1)] pt-5">
        {(previous || next) && (
          <nav aria-label="More in this section" className="grid gap-4 sm:grid-cols-2">
            {previous && <GuideLink guide={previous} direction="Previous" />}
            {next && <GuideLink guide={next} direction="Next" />}
          </nav>
        )}
        {doc.source && doc.source !== "codex" && (
          <details key={slug} className="mt-4 text-sm text-[var(--fg-2)] [overflow-wrap:anywhere]">
            <summary className="w-fit cursor-pointer py-2 hover:underline">Sources</summary>
            <p className="mb-2 leading-relaxed">{doc.source}</p>
            <FreshnessBadge slug={slug} revision={doc.syncedSha} />
          </details>
        )}
      </footer>
    </Shell>
    {chapters.length>0&&<nav className="reader-index" aria-label="On this page">
      <h2>On this page</h2>
      {chapterLinks}
      <Link href="/ecosystem"><Icon name="flow" size={16}/>Ecosystem map</Link>
    </nav>}
    </div>
  );
}

function MissingGuide() {
  return (
    <Shell>
      <Card>
        <p className="mb-2 font-mono text-sm text-[var(--fg-2)]">404</p>
        <h1 className="font-display text-2xl font-semibold">Page not found</h1>
        <nav aria-label="Find a guide" className="mt-5 flex flex-wrap justify-center gap-5 text-sm font-medium text-[var(--accent-text)]">
          <Link href="/search" className="flex items-center gap-2 py-2 hover:underline"><Icon name="search" size={16} />Search the Almanac</Link>
          <Link href="/" className="flex items-center gap-2 py-2 hover:underline"><Icon name="book" size={16} />Almanac home</Link>
        </nav>
      </Card>
    </Shell>
  );
}

function GuideLink({ guide, direction }: { guide: Doc; direction: "Previous" | "Next" }) {
  const next = direction === "Next";
  return (
    <Link href={guide.slug} className={cn(
      "group flex min-w-0 flex-col gap-1 py-2 [overflow-wrap:anywhere]",
      next && "items-end text-right sm:col-start-2"
    )}>
      <span className="flex items-center gap-1 text-xs text-[var(--fg-2)]">
        {!next && <Icon name="arrowLeft" size={14} />}{direction}{next && <Icon name="arrowRight" size={14} />}
      </span>
      <span className="font-medium text-[var(--accent-text)] group-hover:underline">{guide.title}</span>
    </Link>
  );
}

/**
 * Confidential body fetched at request time from the /api/content gateway (S3). The body is NEVER in the
 * client bundle — it arrives here only after the gateway re-verifies the session, the disclosure ack, and
 * logs the read. (In dev mode we pass the dev-viewer header; oidc mode uses the session cookie.)
 */
function GatedBody({ doc, viewerId }: { doc: Doc; viewerId: string }) {
  const [state, setState] = useState<{ status: "loading" | "ok" | "denied"; body?: string }>({ status: "loading" });
  useEffect(() => {
    let live = true;
    const headers: Record<string, string> = { "x-codex-dev-viewer": viewerId };
    if (doc.disclosureRequired && doc.disclosureId) headers["x-codex-ack"] = doc.disclosureId;
    fetch(`/api/content${doc.slug}`, { headers })
      .then(async (r) => (r.ok ? ((await r.json()) as { body: string }) : null))
      .then((d) => { if (live) setState(d ? { status: "ok", body: d.body } : { status: "denied" }); })
      .catch(() => { if (live) setState({ status: "denied" }); });
    return () => { live = false; };
  }, [doc.slug, doc.disclosureRequired, doc.disclosureId, viewerId]);

  if (state.status === "loading") return <p role="status" className="text-sm text-[var(--color-muted)]">Loading document…</p>;
  if (state.status === "denied") return <p role="alert" className="text-sm text-[var(--color-danger)]">Unable to open this document. <Link className="underline" href="/search">Search the Almanac</Link></p>;
  return <Markdown source={state.body ?? ""} />;
}

function Shell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <article className={cn("mx-auto w-full max-w-3xl px-6 py-10", className)}>{children}</article>;
}
function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border bg-[var(--color-panel)] p-8 text-center">{children}</div>;
}
function fmt(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}
