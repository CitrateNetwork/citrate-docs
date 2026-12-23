"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/components/icons";
import { BOARD_LIMITS, type Board, type BoardNode } from "@/lib/ecosystem/board";
import { CARD_H, CARD_W, fitView, zoomAt, type View } from "@/lib/ecosystem/sketch";
import { groups, type Repo } from "@/lib/ecosystem/model";

type Drag = { x: number; y: number; view: View; node?: BoardNode; moved: boolean; pointer: number };
type Props = {
  board: Board; repos: Repo[]; active?: string; edit: (b: Board) => void;
  select: (id?: string) => void; fitKey: number;
};

function connector(from: BoardNode, to: BoardNode, reciprocal: boolean) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const side = Math.abs(dx) / CARD_W >= Math.abs(dy) / CARD_H;
  const offsetX = side ? Math.sign(dx) * (CARD_W / 2 + 3) : 0;
  const offsetY = side ? 0 : Math.sign(dy) * (CARD_H / 2 + 3);
  // Opposite directions need separate paths so both arrowheads and labels remain visible.
  const centerX = CARD_W / 2 + (reciprocal && !side ? Math.sign(dy) * 59 : 0);
  const centerY = CARD_H / 2 + (reciprocal && side ? Math.sign(dx) * 14 : 0);
  const x1 = from.x + centerX + offsetX;
  const y1 = from.y + centerY + offsetY;
  const x2 = to.x + centerX - offsetX;
  const y2 = to.y + centerY - offsetY;
  const x = (x1 + x2) / 2, y = (y1 + y2) / 2;
  const controls = side ? [x, y1, x, y2] : [x1, y, x2, y];
  return { d: "M" + x1 + " " + y1 + " C" + controls.join(" ") + " " + x2 + " " + y2, x, y };
}

export function SketchCanvas({ board, repos, active, edit, select, fitKey }: Props) {
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 1 });
  const nodes = new Map(board.nodes.map(n => [n.id, n]));
  const links = new Set(board.edges.map(e => e.from + ">" + e.to));
  const lookup = new Map(repos.map(r => [r.name, r]));
  const arrow = useId().replace(/[^a-z0-9-]/gi, "") + "-arrow";
  const currentNodes = useRef(board.nodes);
  useEffect(() => { currentNodes.current = board.nodes; }, [board.nodes]);

  function fit() {
    const rect = canvas.current?.getBoundingClientRect();
    if (rect?.width && rect.height) setView(fitView(currentNodes.current, rect));
  }
  useEffect(fit, [board.nodes.length, fitKey]);
  useEffect(() => {
    const el = canvas.current!;
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      setView(prev => zoomAt(prev, Math.exp(Math.max(-.5, Math.min(.5, -e.deltaY * .002))), e.clientX - rect.x, e.clientY - rect.y));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { observer.disconnect(); el.removeEventListener("wheel", wheel); };
  }, []);

  function zoom(factor: number) {
    const el = canvas.current!;
    setView(v => zoomAt(v, factor, el.clientWidth / 2, el.clientHeight / 2));
  }
  function move(node: BoardNode, dx: number, dy: number) {
    const bound = (n: number) => Math.max(-BOARD_LIMITS.coordinate, Math.min(BOARD_LIMITS.coordinate, Math.round(n)));
    const updated = { ...node, x: bound(node.x + dx), y: bound(node.y + dy) };
    edit({ ...board, nodes: board.nodes.map(n => n.id === node.id ? updated : n) });
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const id = (e.target as Element).closest<HTMLElement>("[data-card]")?.dataset.card;
    drag.current = { x: e.clientX, y: e.clientY, node: id ? nodes.get(id) : undefined, view, moved: false, pointer: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function change(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (d.node) move(d.node, dx / d.view.scale, dy / d.view.scale);
    else setView({ ...d.view, x: d.view.x + dx, y: d.view.y + dy });
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    if (!d.moved) select(d.node?.id);
    drag.current = null;
  }

  return <div className="sk-stage">
    <div className="sk-viewport" ref={canvas} onPointerDown={start} onPointerMove={change}
      onPointerUp={finish} onLostPointerCapture={() => { drag.current = null; }}
      style={{ backgroundPosition: view.x + "px " + view.y + "px" }}
      role="group" aria-label="Board canvas. Select a node to edit it. Use arrow keys to move a focused node.">
      <div className="sk-world" style={{ transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})` }}>
        <svg className="sk-lines" width="1" height="1" aria-hidden>
          <defs><marker id={arrow} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0 0L7 3.5L0 7Z" fill="var(--brand-ink)" />
          </marker></defs>
          {board.edges.map(edge => {
            const { x, y, d } = connector(nodes.get(edge.from)!, nodes.get(edge.to)!, links.has(edge.to + ">" + edge.from));
            return <g key={edge.from + ">" + edge.to}>
              <path d={d} fill="none" stroke="var(--brand-ink)" strokeWidth={active === edge.from || active === edge.to ? 2.5 : 1.5}
                markerEnd={"url(#" + arrow + ")"} />
              {edge.label && <text x={x} y={y + 4} textAnchor="middle">{edge.label.length > 16 ? edge.label.slice(0, 15) + "…" : edge.label}</text>}
            </g>;
          })}
        </svg>
        {board.nodes.map(n => {
          const repo = n.repo ? lookup.get(n.repo) : null;
          const group = repo ? groups[repo.group] : null;
          return <button key={n.id} data-card={n.id} className="sk-card" aria-pressed={active === n.id}
            style={{ left: n.x, top: n.y, width: CARD_W, height: CARD_H }}
            onClick={e => { if (e.detail === 0) select(n.id); }}
            onFocus={e => {
              if (!e.currentTarget.matches(":focus-visible")) return;
              const el = canvas.current!;
              const box = el.getBoundingClientRect(), card = e.currentTarget.getBoundingClientRect();
              if (card.left < box.left || card.right > box.right || card.top < box.top || card.bottom > box.bottom) {
                setView(v => ({ ...v, x: box.width / 2 - (n.x + CARD_W / 2) * v.scale, y: box.height / 2 - (n.y + CARD_H / 2) * v.scale }));
              }
            }}
            onKeyDown={e => {
              const p = e.shiftKey ? 40 : 8;
              const directions: Record<string, [number, number]> = { ArrowUp: [0, -p], ArrowDown: [0, p], ArrowLeft: [-p, 0], ArrowRight: [p, 0] };
              if (directions[e.key]) { e.preventDefault(); move(n, ...directions[e.key]); }
            }}>
            <span><i style={{ background: group?.tint, color: group?.color }}><Icon name={group?.icon ?? "spark"} size={14}/></i>
              {repo?.group ?? (n.repo ? "Repository" : "Idea")}</span>
            <strong>{n.label}</strong><small>{n.note || n.repo || "Add a note"}</small>
          </button>;
        })}
      </div>
    </div>
    <div className="sk-zoom">
      <button aria-label="Zoom out" title="Zoom out" onClick={() => zoom(.8)}><Icon name="minus"/></button>
      <output>{Math.round(view.scale * 100)}%</output>
      <button aria-label="Zoom in" title="Zoom in" onClick={() => zoom(1.25)}><Icon name="plus"/></button>
      <button aria-label="Fit board" title="Fit board" onClick={fit}><Icon name="fit"/></button>
    </div>
    <span className="sk-tip">Drag to move · Scroll to zoom · Select to connect</span>
  </div>;
}
