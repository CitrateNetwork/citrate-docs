import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, PUT } from "@/app/api/ecosystem/board/route";
import { BOARD_LIMITS, emptyBoard, isBoard, type Board } from "@/lib/ecosystem/board";

const auth = vi.hoisted(() => ({ result: "granted" }));
vi.mock("@/lib/auth/employee", () => ({ employeeAccess: async () => auth.result }));

const origin = "https://docs.citrate.ai";
const path = origin + "/api/ecosystem/board";
const url = "https://example.upstash.io";
const outline: Board = {
  revision: 0,
  nodes: [
    { id: "repo:one", label: "Desktop", repo: "citrate-core", x: 47.5, y: -13, note: "" },
    { id: "new", label: "Demo", x: 15, y: 21, note: "Invite the team" },
  ],
  edges: [{ from: "repo:one", to: "new", label: "opens" }],
};

function read() { return GET(new Request(path)); }
function write(body: unknown = outline, headers: Record<string, string> = {}) {
  return PUT(new Request(path, {
    method: "PUT", body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { origin, "content-type": "application/json; charset=utf-8", ...headers },
  }));
}

const data = new Map<string, string>();
let count = 0;
let anotherWriter = false;
let unavailable = false;
const rest = vi.fn(async (input: string, init: RequestInit) => {
  if (input === url + "/pipeline") return Response.json([{ result: count + 1 }, { result: 1 }]);
  if (unavailable) return Response.json({ error: "private upstream detail" }, { status: 500 });
  if (input !== url || init.cache !== "no-store" || init.redirect !== "error" ||
      new Headers(init.headers).get("authorization") !== "Bearer test-token") {
    throw new Error("unexpected storage request");
  }
  const command = JSON.parse(String(init.body));
  if (command[0] === "GET") return Response.json({ result: data.get(command[1]) ?? null });
  if (command[0] !== "EVAL") throw new Error("unexpected command");
  const [, , , key, previous, next] = command;
  if (anotherWriter || (data.get(key) ?? "") !== previous) return Response.json({ result: 0 });
  data.set(key, next);
  return Response.json({ result: 1 });
});

beforeEach(() => {
  auth.result = "granted";
  data.clear();
  count = 0;
  anotherWriter = false;
  unavailable = false;
  rest.mockClear();
  vi.stubGlobal("fetch", rest);
  vi.stubEnv("ALMANAC_STORE_MODE", undefined);
  vi.stubEnv("UPSTASH_REDIS_REST_URL", url);
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
  vi.stubEnv("VERCEL_ENV", "preview");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("shared board validation", () => {
  it("accepts the initial and linked board", () => {
    expect(isBoard(emptyBoard())).toBe(true);
    expect(isBoard(outline)).toBe(true);
  });
  it.each([
    { revision: -1 }, { revision: 0.5 }, { revision: "0" }, { revision: Number.MAX_SAFE_INTEGER + 1 },
    { other: "unrecognized" }, { nodes: [null] }, { edges: [null] },
    { nodes: [...outline.nodes, outline.nodes[0]] }, { edges: [...outline.edges, outline.edges[0]] },
    { nodes: Array.from({ length: 129 }, (_, i) => ({ ...outline.nodes[0], id: String(i) })) },
    { edges: [{ from: "repo:one", to: "repo:one", label: "" }] },
    { edges: [{ from: "repo:one", to: "unknown", label: "" }] },
    { edges: [{ ...outline.edges[0], label: "x".repeat(81) }] },
  ])("rejects invalid board shape %#", change => {
    expect(isBoard({ ...outline, ...change })).toBe(false);
  });
  it.each([
    { label: " " }, { label: "a".repeat(121) }, { note: "a".repeat(1601) }, { id: "bad id" },
    { x: Infinity }, { y: -100001 }, { x: NaN }, { repo: ".." }, { repo: "elsewhere/path" },
    { id: "" }, { repo: "" }, { link: "https://elsewhere.example" },
  ])("rejects invalid node %#", change => {
    expect(isBoard({ ...emptyBoard(), nodes: [{ ...outline.nodes[0], ...change }] })).toBe(false);
  });
});

describe("shared team board route", () => {
  it.each([["anonymous", 401], ["denied", 403]] as const)("blocks %s before storage", async (result, status) => {
    auth.result = result;
    for (const res of [await read(), await write()]) {
      expect(res.status).toBe(status);
      expect(res.headers.get("cache-control")).toContain("no-store");
    }
    expect(rest).not.toHaveBeenCalled();
  });
  it("rejects missing, null or cross-origin writes before storage", async () => {
    for (const value of ["", "null", origin + ".example", "http://docs.citrate.ai", "https://other.citrate.ai"]) {
      expect((await write(outline, { origin: value })).status).toBe(403);
    }
    expect((await PUT(new Request(path, { method: "PUT" }))).status).toBe(403);
    expect(rest).not.toHaveBeenCalled();
  });
  it.each([
    ["UPSTASH_REDIS_REST_TOKEN", ""], ["UPSTASH_REDIS_REST_URL", ""],
    ["UPSTASH_REDIS_REST_URL", "http://example.upstash.io"],
    ["UPSTASH_REDIS_REST_URL", "https://example.upstash.io.example"],
  ])("fails closed without a valid %s", async (key, value) => {
    vi.stubEnv(key, value);
    expect((await read()).status).toBe(503);
    expect((await write()).status).toBe(503);
    expect(rest).not.toHaveBeenCalled();
  });
  it("saves and reloads an incremented revision, isolating production from preview", async () => {
    expect(await (await read()).json()).toEqual(emptyBoard());
    const first = await write();
    expect(first.status).toBe(200);
    expect(first.headers.get("cache-control")).toBe("private, no-store");
    const saved = { ...outline, revision: 1 };
    expect(await first.json()).toEqual(saved);
    expect(await (await read()).json()).toEqual(saved);
    expect((await write()).status).toBe(409);
    expect((await write({ ...outline, revision: 7 })).status).toBe(409);
    expect(await (await write({ ...emptyBoard(), revision: 1 })).json()).toEqual({ ...emptyBoard(), revision: 2 });
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await (await read()).json()).toEqual(emptyBoard());
  });
  it("returns a conflict when a second writer wins between read and atomic save", async () => {
    anotherWriter = true;
    const res = await write();
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "revision_conflict" });
  });
  it("never overwrites corrupt storage or returns upstream details", async () => {
    await write();
    const key = [...data.keys()][0];
    data.set(key, '{"revision":1,"nodes":[{"private":"detail"}],"edges":[]}');
    expect((await read()).status).toBe(503);
    expect((await write({ ...outline, revision: 1 })).status).toBe(503);
    expect(data.get(key)).toContain("private");
    unavailable = true;
    for (const response of [await read(), await write()]) {
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ error: "storage_unavailable" });
    }
  });
  it("rejects oversized input by declared and actual byte count, malformed JSON and invalid shapes", async () => {
    expect((await write(outline, { "content-length": "262145" })).status).toBe(413);
    expect((await write("é".repeat(BOARD_LIMITS.bytes / 2 + 1))).status).toBe(413);
    expect((await write("{")).status).toBe(400);
    expect((await write({ ...outline, edges: [{}] })).status).toBe(400);
    expect((await write(outline, { "content-type": "text/plain" })).status).toBe(415);
    expect(data.size).toBe(0);
  });
  it("enforces distinct shared rate limits and returns retry guidance", async () => {
    count = 40;
    const limited = await write();
    expect(limited.status).toBe(429);
    expect(limited.headers.has("retry-after")).toBe(true);
    expect(limited.headers.get("cache-control")).toContain("no-store");
    expect((await read()).status).toBe(200);
    count = 180;
    expect((await read()).status).toBe(429);
    expect(data.size).toBe(0);
  });
});
