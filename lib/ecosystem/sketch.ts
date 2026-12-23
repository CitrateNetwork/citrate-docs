import { BOARD_LIMITS, isBoard, type Board, type BoardNode } from "./board";
import type { Repo } from "./model";

export const CARD_W = 206;
export const CARD_H = 100;
export type View = { x: number; y: number; scale: number };
export type Size = { width: number; height: number };

export function fitView(nodes: BoardNode[], size: Size): View {
  if (!nodes.length) return { x: 0, y: 0, scale: 1 };
  const xs = nodes.map(n => n.x);
  const ys = nodes.map(n => n.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const w = Math.max(...xs) + CARD_W - left;
  const h = Math.max(...ys) + CARD_H - top;
  const scale = Math.max(.001, Math.min(1, (size.width - 48) / w, (size.height - 92) / h));
  return { x: size.width / 2 - (left + w / 2) * scale, y: (size.height - 42) / 2 - (top + h / 2) * scale, scale };
}

export function zoomAt(view: View, factor: number, x: number, y: number): View {
  const scale = Math.max(.001, Math.min(2.5, view.scale * factor));
  const ratio = scale / view.scale;
  return { x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio, scale };
}

export function withoutNode(board: Board, id: string): Board {
  return {
    ...board, nodes: board.nodes.filter(n => n.id !== id),
    edges: board.edges.filter(edge => edge.from !== id && edge.to !== id),
  };
}

// Look for an open cell in a compact grid. Dragged cards retain their positions.
export function nextPosition(nodes: BoardNode[], vertical = false) {
  for (let ring = 0; ring <= nodes.length + 1; ring++) {
    for (let column = 0; column <= ring; column++) {
      const choices = [[ring, column], [column, ring]];
      for (const [cx, cy] of vertical ? choices.reverse() : choices) {
        const x = cx * (CARD_W + 90);
        const y = cy * (CARD_H + 68);
        if (!nodes.some(n => Math.abs(n.x - x) < CARD_W + 16 && Math.abs(n.y - y) < CARD_H + 16)) {
          return { x, y };
        }
      }
    }
  }
  throw new Error("No open cell");
}

export function sketchFile(board: Board, team: boolean) {
  return JSON.stringify({ version: 1, audience: team ? "team" : "public", board });
}

/** A team export may never populate a personal draft. A loaded file never
 * supplies the target revision for a team save. Check repository visibility
 * again on every public restore, including previously saved browser drafts. */
export function readSketch(raw: string, team: boolean, repos: Repo[], revision: number): Board | null {
  if (new TextEncoder().encode(raw).length > BOARD_LIMITS.bytes + 128) return null;
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !(data.audience === "public" || (team && data.audience === "team")) ||
        !isBoard(data.board)) return null;
    const visible = new Set(repos.filter(r => r.visibility === "public").map(r => r.name));
    if (!team && data.board.nodes.some((n: BoardNode) => n.repo && !visible.has(n.repo))) return null;
    return { ...data.board, revision };
  } catch {
    return null;
  }
}

/** Generate an optional starting sketch using only relationships in this inventory. */
export function starterSketch(repos: Repo[], revision: number, narrow = false): Board | null {
  const root = repos.find(r => r.dependencies.some(name => name !== r.name && repos.some(other => other.name === name)));
  if (!root) return null;
  const related = repos.filter(r => r.name !== root.name && root.dependencies.includes(r.name)).slice(0, 3);
  const vertical = narrow && related.length <= 2;
  const nodes = [root, ...related].map((repo, i) => ({
    id: "repo:" + repo.name, repo: repo.name, label: repo.title.slice(0, BOARD_LIMITS.label), note: "",
    x: vertical ? (i === 0 ? (related.length - 1) / 2 : i - 1) * (CARD_W + 16) : i === 0 ? 0 : CARD_W + 130,
    y: vertical ? (i === 0 ? 0 : CARD_H + 104) : (i === 0 ? (related.length - 1) / 2 : i - 1) * (CARD_H + 44),
  }));
  return { revision, nodes, edges: nodes.slice(1).map(n => ({ from: nodes[0].id, to: n.id, label: "related to" })) };
}
