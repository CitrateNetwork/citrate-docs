import { describe, expect, it } from "vitest";
import { emptyBoard, isBoard, type Board } from "@/lib/ecosystem/board";
import type { Repo } from "@/lib/ecosystem/model";
import {
  CARD_H, CARD_W, fitView, nextPosition, readSketch, sketchFile, starterSketch, withoutNode, zoomAt,
} from "@/lib/ecosystem/sketch";

function item(name: string, deps: string[] = [], visibility: Repo["visibility"] = "public"): Repo {
  return {
    name, title: name.toUpperCase(), dependencies: deps, description: "", visibility,
    group: "Applications", pushedAt: null, url: "", work: null, language: null, archived: false,
  };
}
const repos = [item("one", ["two", "three", "missing"]), item("two"), item("three")];
const board = starterSketch(repos, 0)!;

describe("sketch data", () => {
  it("starts from relationships present in the visible inventory", () => {
    expect(isBoard(board)).toBe(true);
    expect(board.nodes.map(n => n.repo)).toEqual(["one", "two", "three"]);
    expect(board.edges.map(e => [e.from, e.to])).toEqual([["repo:one", "repo:two"], ["repo:one", "repo:three"]]);
    expect(starterSketch([repos[0]], 0)).toBeNull();
    expect(starterSketch([], 0)).toBeNull();
  });
  it("removes incident connections without mutating the previous draft", () => {
    const result = withoutNode(board, "repo:two");
    expect(result.nodes.length).toBe(2);
    expect(result.edges).toEqual([board.edges[1]]);
    expect(withoutNode(result, "repo:one").edges).toEqual([]);
    expect(isBoard(result)).toBe(true);
    expect(board.edges).toHaveLength(2);
  });
  it("ignores an imported revision and keeps the current shared base", () => {
    const incoming = sketchFile({ ...board, revision: 123 }, false);
    expect(readSketch(incoming, false, repos, 0)).toEqual(board);
    expect(readSketch(incoming, true, repos, 8)).toEqual({ ...board, revision: 8 });
  });
  it("blocks team exports and missing or newly private repos in personal drafts", () => {
    const team = sketchFile(board, true);
    expect(readSketch(team, false, repos, 0)).toBeNull();
    expect(readSketch(team, true, repos, 5)?.revision).toBe(5);
    const publicFile = sketchFile(board, false);
    expect(readSketch(publicFile, false, repos.slice(1), 0)).toBeNull();
    expect(readSketch(publicFile, false, [item("one", [], "private"), ...repos.slice(1)], 0)).toBeNull();
  });
  it("rejects unknown schemas, malformed exports, oversized files and dangling edges", () => {
    expect(readSketch("?", false, repos, 0)).toBeNull();
    expect(readSketch(" ".repeat(270000), true, repos, 0)).toBeNull();
    expect(readSketch(JSON.stringify({ version: 2, audience: "public", board }), true, repos, 0)).toBeNull();
    expect(readSketch(sketchFile({ ...board, nodes: [] }, true), true, repos, 0)).toBeNull();
  });
});

describe("sketch layout", () => {
  it("prefers a vertical flow on a phone without reordering existing boards", () => {
    const small = starterSketch(repos, 0, true)!;
    expect(small.nodes[1].y).toBeGreaterThan(small.nodes[0].y);
    expect(small.nodes[1].x).toBeLessThan(small.nodes[0].x);
    const first = { ...board.nodes[0], ...nextPosition([]) };
    expect(nextPosition([first], true).x).toEqual(0);
    expect(nextPosition([first], false).x).toBeGreaterThan(0);
    expect(isBoard(small)).toBe(true);
  });
  it("places each new node in a free cell up to the board limit", () => {
    const next: Board = emptyBoard();
    for (let i = 0; i < 128; i++) {
      const spot = nextPosition(next.nodes);
      expect(next.nodes.some(n => Math.abs(spot.x - n.x) < CARD_W && Math.abs(spot.y - n.y) < CARD_H)).toBe(false);
      next.nodes.push({ id: String(i), label: String(i), note: "", ...spot });
    }
    expect(isBoard(next)).toBe(true);
  });
  it.each([{ width: 335, height: 430 }, { width: 1100, height: 650 }])("fits cards in $width × $height", size => {
    const moved = board.nodes.map((n, i) => ({ ...n, x: n.x - 200, y: n.y - i * 300 }));
    const view = fitView(moved, size);
    for (const n of moved) {
      expect(view.x + n.x * view.scale).toBeGreaterThanOrEqual(0);
      expect(view.y + n.y * view.scale).toBeGreaterThanOrEqual(0);
      expect(view.x + (n.x + CARD_W) * view.scale).toBeLessThanOrEqual(size.width);
      expect(view.y + (n.y + CARD_H) * view.scale).toBeLessThanOrEqual(size.height - 42);
    }
  });
  it("keeps the point under the cursor fixed while zooming", () => {
    const view = { x: 110, y: -10, scale: .7 };
    const next = zoomAt(view, 1.25, 350, 200);
    expect((350 - view.x) / view.scale).toBeCloseTo((350 - next.x) / next.scale);
    expect((200 - view.y) / view.scale).toBeCloseTo((200 - next.y) / next.scale);
  });
});
