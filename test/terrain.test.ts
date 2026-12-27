import { describe, expect, it } from "vitest";
import {
  columns, contour, ditherThresholds, height, landscape, pick, projectX, rise, route, rows, topics,
} from "@/lib/terrain";

describe("Almanac terrain", () => {
  it("hydrates the same relief and preserves the original four-stop route", () => {
    const first = landscape();
    expect(landscape()).toEqual(first);
    expect(first.grid).toHaveLength(rows * columns);
    const points = topics.map(({ u, v }, i) =>
      [Math.round(projectX(u, v)), Math.round(first.pins[i])].join(","));
    expect(route(points)).toBe("M205,178 L354,70 L489,211 L341,276 Z");
  });

  it("varies both contours and summits while leaving room for labels", () => {
    const frames = [0, .5, .999].map(value => landscape(() => value));
    for (const { grid, pins } of frames) {
      expect([...grid, ...pins].every(y => y >= 64 && y < height)).toBe(true);
      expect(pins[2]).toBeGreaterThan(190);
    }
    expect(new Set(frames.map(f => contour(23, f.grid))).size).toBe(frames.length);
    expect(new Set(frames.map(f => f.pins[0])).size).toBe(frames.length);
  });

  it("picks the visible blended contour and raises only the region under the cursor", () => {
    const a = landscape(), b = landscape(() => .35);
    const row = 43, column = 45;
    const line = contour(row, a.grid, b.grid, .5).split(" ");
    const [x, y] = line[column].split(",").map(Number);
    const cursor = pick(x, y + 1, a, b, .5)!;
    expect(cursor.u).toBeCloseTo(column / (columns - 1), 2);
    expect(cursor.v).toBe(row / (rows - 1));
    const raised = contour(row, a.grid, b.grid, .5, cursor, 20).split(" ");
    const [raisedX, raisedY] = raised[column].split(",").map(Number);
    expect(raisedX).toBe(x);
    expect(raisedY).toBeCloseTo(y - 20, 1);
    expect(raised[0]).toBe(line[0]);
    expect(pick(-1, y, a, b, .5)).toBeUndefined();
  });

  it("lifts a focused summit without disturbing other waypoints", () => {
    const lifts = topics.map(({ u, v }) => rise(u, v, topics[0], 20));
    expect(lifts).toEqual([20, 0, 0, 0]);
  });
});

describe("terrain dissolve", () => {
  it("keeps every cell at the start and clears even partial tiles by the end", () => {
    const cells = ditherThresholds(83, 57, .4, .7);
    expect(cells).toHaveLength(83 * 57);
    expect(cells.every(t => t > 0 && t <= 255)).toBe(true);
    expect(Math.min(...cells)).toBeLessThan(26);
    expect(Math.max(...cells)).toBeGreaterThan(229);
  });

  it("starts within one Bayer tile of the click, including all four corners", () => {
    for (const [x, y] of [[0, 0], [0, 1], [1, 0], [1, 1], [.25, .75]]) {
      const cells = ditherThresholds(96, 64, x, y);
      const first = cells.indexOf(Math.min(...cells));
      expect(Math.abs(first % 96 - x * 95)).toBeLessThan(4);
      expect(Math.abs(Math.floor(first / 96) - y * 63)).toBeLessThan(4);
    }
  });

  it("interleaves cleared and intact pixels halfway along the diagonal wave", () => {
    const cells = ditherThresholds(128, 80, 0, 0);
    const cleared = (x: number, y: number) => cells[y * 128 + x] <= 127;
    for (let y = 40; y < 44; y++) {
      for (let x = 64; x < 68; x++) {
        expect(cleared(x, y)).toBe((x + y) % 2 === 0);
      }
    }
  });
});
