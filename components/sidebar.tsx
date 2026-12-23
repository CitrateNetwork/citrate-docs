"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { filterNav, mockApi, NavNode } from "@/prototype/fixtures";
import { MERGED_NAV } from "@/lib/codex-nav";
import { useViewer } from "./providers";
import { TierChip } from "./tier-chip";
import { Icon } from "./icons";
import { cn } from "@/lib/cn";

/** Tier-aware sidebar (DESIGN_BRIEF §3/§5.3). Renders the filtered IA; locked leaves show as locked. */
export function Sidebar() {
  const { session } = useViewer();
  const pathname = usePathname();
  const nav = useMemo(() => filterNav(MERGED_NAV, session, Date.now()), [session]); // DOC-B-005: real clock
  const [closed, setClosed] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setClosed((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <nav className="reader-sidebar flex h-full flex-col gap-1 overflow-y-auto px-3 py-4 text-sm">
      <Link className="reader-side-map" href="/ecosystem"><Icon name="flow"/>Ecosystem map</Link>
      {nav.map((group) =>
        group.children?.length ? (
          <div key={group.id} className="mb-2">
            <button
              onClick={() => toggle(group.id)}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)] hover:bg-[var(--color-panel)]"
            >
              <span className="flex items-center gap-2">
                {group.title}
                {group.tier !== "public" && <TierChip tier={group.tier} />}
              </span>
              <Icon name={closed.has(group.id) ? "chevRight" : "chevDown"} size={13} />
            </button>
            {!closed.has(group.id) && (
              <ul className="mt-1 space-y-0.5">
                {group.children.map((node) => (
                  <li key={node.id}>
                    <Leaf node={node} active={pathname === node.slug} session={session} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <Leaf key={group.id} node={group} active={pathname === group.slug} session={session} />
        )
      )}
    </nav>
  );
}

function Leaf({
  node,
  active,
  session,
}: {
  node: NavNode;
  active: boolean;
  session: ReturnType<typeof useViewer>["session"];
}) {
  const vis = mockApi.visibility(session, node, Date.now()); // DOC-B-005: real clock
  const locked = vis === "locked";
  const isTut = node.kind === "tutorials";
  const isSandbox = node.kind === "sandbox";

  return (
    <Link
      href={node.slug ?? "#"}
      aria-current={active?"page":undefined} title={node.title}
      className={cn(
        "group flex items-center justify-between gap-2 rounded-md px-2 py-1.5",
        active ? "bg-[color-mix(in_oklab,var(--color-citrate)_14%,transparent)] text-[var(--color-fg)]" : "hover:bg-[var(--color-panel)]",
        locked && "opacity-60"
      )}
    >
      <span className="flex items-center gap-2 truncate">
        {isTut && <Icon name="arrowRight" size={12} style={{ color: "var(--accent-text)" }} />}
        {isSandbox && <Icon name="play" size={12} />}
        <span className={cn("truncate", isTut && "text-[var(--color-muted)]")}>{node.title}</span>
      </span>
      <span className="flex items-center gap-1">
        {node.tier !== "public" && <TierChip tier={node.tier} />}
        {locked && <Icon name="lock" size={12} />}
      </span>
    </Link>
  );
}
