/** Shared shape for the team board and local sketches. Labels and notes are plain text. */
export type BoardNode = {
  id: string;
  label: string;
  note: string;
  x: number;
  y: number;
  repo?: string;
};
export type BoardEdge = { from: string; to: string; label: string };
export type Board = { revision: number; nodes: BoardNode[]; edges: BoardEdge[] };
export const BOARD_LIMITS = {
  bytes: 256 * 1024, nodes: 128, edges: 384, label: 120, note: 1600,
  edgeLabel: 80, coordinate: 100_000,
} as const;

export function emptyBoard(): Board {
  return { revision: 0, nodes: [], edges: [] };
}

function only(value: unknown, fields: string[]): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => fields.includes(key));
}

function coordinate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= BOARD_LIMITS.coordinate;
}

function node(value: unknown): value is BoardNode {
  if (!only(value, ["id", "label", "note", "x", "y", "repo"])) return false;
  return typeof value.id === "string" && /^[A-Za-z0-9_:.-]{1,128}$/.test(value.id) &&
    typeof value.label === "string" && !!value.label.trim() && value.label.length <= BOARD_LIMITS.label &&
    typeof value.note === "string" && value.note.length <= BOARD_LIMITS.note &&
    coordinate(value.x) && coordinate(value.y) &&
    (value.repo === undefined || (typeof value.repo === "string" &&
      /^[A-Za-z0-9_.-]{1,100}$/.test(value.repo) && value.repo !== "." && value.repo !== ".."));
}

/** Reject unrecognized fields, dangling endpoints and duplicate identities. */
export function isBoard(value: unknown): value is Board {
  if (!only(value, ["revision", "nodes", "edges"]) ||
      typeof value.revision !== "number" || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      !Array.isArray(value.nodes) || value.nodes.length > BOARD_LIMITS.nodes ||
      !Array.isArray(value.edges) || value.edges.length > BOARD_LIMITS.edges) return false;
  const ids = new Set<string>();
  for (const item of value.nodes) {
    if (!node(item) || ids.has(item.id)) return false;
    ids.add(item.id);
  }
  const pairs = new Set<string>();
  for (const edge of value.edges) {
    if (!only(edge, ["from", "to", "label"]) ||
        typeof edge.from !== "string" || typeof edge.to !== "string" ||
        !ids.has(edge.from) || !ids.has(edge.to) || edge.from === edge.to ||
        typeof edge.label !== "string" || edge.label.length > BOARD_LIMITS.edgeLabel) return false;
    const pair = edge.from + ">" + edge.to;
    if (pairs.has(pair)) return false;
    pairs.add(pair);
  }
  return true;
}
