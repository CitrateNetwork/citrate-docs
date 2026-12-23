import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, PUT } from "@/app/api/ecosystem/board/route";
import { BOARD_LIMITS, emptyBoard, type Board } from "@/lib/ecosystem/board";
import { resetRateLimits } from "@/lib/security/rate-limit";

const auth = vi.hoisted(() => ({ result: "granted" }));
vi.mock("@/lib/auth/employee", () => ({ employeeAccess: async () => auth.result }));

const origin = "https://docs.citrate.ai";
const route = origin + "/api/ecosystem/board";
const pathname = "almanac/v1/team-board.json";
const object = "https://preview.private.blob.vercel-storage.com/" + pathname;
const token = "local_test_blob_preview_fixture";
const board: Board = {
  revision: 0, nodes: [{ id: "a", label: "Café", note: "Private note", x: 0, y: 1 }], edges: [],
};
const initial = { ...board, revision: 1 };
function read() { return GET(new Request(route)); }
function save(input: Board = board, from = origin) {
  return PUT(new Request(route, {
    method: "PUT", headers: { origin: from, "content-type": "application/json" },
    body: JSON.stringify(input),
  }));
}

// Exercise the installed Blob SDK through its HTTP boundary. No live store,
// credentials, or SDK-level mock is required.
let stored: { body: string; etag: string } | null;
let writeError: Response | null;
const transport = vi.fn(async (input: string, init: RequestInit) => {
  const headers = new Headers(init.headers);
  if (headers.get("authorization") !== "Bearer " + token || !init.signal) {
    return new Response(null, { status: 403 });
  }
  if (init.method === "GET") {
    if (input !== object + "?cache=0") return new Response(null, { status: 403 });
    return stored ? new Response(stored.body, { headers: { etag: stored.etag } })
      : new Response(null, { status: 404 });
  }
  if (init.method !== "PUT" || new URL(input).searchParams.get("pathname") !== pathname ||
      headers.get("x-vercel-blob-access") !== "private" || headers.get("x-add-random-suffix") !== "0" ||
      headers.get("x-content-type") !== "application/json") {
    return Response.json({ error: { code: "forbidden" } }, { status: 403 });
  }
  if (writeError) return writeError;
  const match = headers.get("x-if-match");
  const overwrite = headers.get("x-allow-overwrite");
  if (match && (overwrite !== "1" || match !== stored?.etag)) {
    return Response.json({ error: { code: "precondition_failed" } }, { status: 412 });
  }
  if (!match && (overwrite !== "0" || stored)) {
    return Response.json({ error: { code: "bad_request", message: "Already exists" } }, { status: 400 });
  }
  stored = { body: String(init.body), etag: match ? '"second"' : '"first"' };
  return Response.json({ pathname, url: object, etag: stored.etag });
});

beforeEach(() => {
  auth.result = "granted";
  resetRateLimits();
  stored = null;
  writeError = null;
  transport.mockReset();
  vi.stubGlobal("fetch", transport);
  for (const key of ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN", "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN", "VERCEL_OIDC_TOKEN"]) vi.stubEnv(key, undefined);
  vi.stubEnv("ALMANAC_STORE_MODE", "private-blob");
  vi.stubEnv("ALMANAC_BLOB_READ_WRITE_TOKEN", token);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("private Blob team board", () => {
  it.each([['"first"', 200], ['"newer"', 409]] as const)(
    "pairs a compressed GET with the strong metadata version %s", async (etag, status) => {
      stored = {body:JSON.stringify(initial),etag:'"first"'};
      transport.mockImplementationOnce(async () =>
        Response.json(initial, {headers:{etag:'W/"first"'}}))
        .mockImplementationOnce(async () => Response.json({pathname,etag}));
      expect((await save(initial)).status).toBe(status);
      const writes = transport.mock.calls.filter(([, init]) => init.method === "PUT");
      expect(writes).toHaveLength(status === 200 ? 1 : 0);
      if (writes.length) expect(new Headers(writes[0][1].headers).get("x-if-match")).toBe('"first"');
    },
  );

  it("checks employee and origin before any storage request", async () => {
    auth.result = "anonymous";
    expect((await read()).status).toBe(401);
    auth.result = "denied";
    expect((await save()).status).toBe(403);
    auth.result = "granted";
    expect((await save(board, origin + ".example")).status).toBe(403);
    expect(transport).not.toHaveBeenCalled();
  });

  it.each(["private-blob", "", "unknown"])("fails closed for %s without dedicated credentials", async mode => {
    vi.stubEnv("ALMANAC_STORE_MODE", mode);
    vi.stubEnv("ALMANAC_BLOB_READ_WRITE_TOKEN", undefined);
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "unrelated");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "other-store");
    expect((await read()).status).toBe(503);
    expect((await save()).status).toBe(503);
    expect(transport).not.toHaveBeenCalled();
  });

  it("creates, reads and conditionally updates one private object without returning its metadata", async () => {
    expect(await (await read()).json()).toEqual(emptyBoard());
    const created = await save();
    expect(created.headers.get("cache-control")).toBe("private, no-store");
    expect(await created.json()).toEqual(initial);
    expect(await (await read()).json()).toEqual(initial);
    expect((await save()).status).toBe(409);
    expect(await (await save(initial)).json()).toEqual({ ...initial, revision: 2 });
    expect(stored?.etag).toBe('"second"');
    expect(transport.mock.calls.filter(([, init]) => init.method === "PUT")).toHaveLength(2);
  });

  it.each([0, 1])("permits exactly one simultaneous writer from revision %i", async revision => {
    if (revision) stored = { body: JSON.stringify(initial), etag: '"first"' };
    const results = await Promise.all([save({ ...board, revision }), save({ ...emptyBoard(), revision })]);
    expect(results.map(res => res.status).sort()).toEqual([200, 409]);
    expect(await results.find(res => res.status === 409)!.json()).toEqual({ error: "revision_conflict" });
    expect(JSON.parse(stored!.body)).toEqual(await results.find(res => res.ok)!.json());
    expect(transport.mock.calls.filter(([, init]) => init.method === "PUT")).toHaveLength(2);
  });

  it.each([
    ["invalid JSON", () => new Response("{", { headers: { etag: "a" } })],
    ["uninitialized revision", () => Response.json(board, { headers: { etag: "a" } })],
    ["missing ETag", () => Response.json(initial)],
    ["wildcard ETag", () => Response.json(initial, { headers: { etag: "*" } })],
    ["unexpected 304", () => new Response(null, { status: 304 })],
    ["invalid UTF-8", () => new Response(new Uint8Array([255]), { headers: { etag: "a" } })],
    ["oversized body", () => new Response(JSON.stringify(initial) + " ".repeat(BOARD_LIMITS.bytes), { headers: { etag: "a" } })],
    ["oversized length", () => Response.json(initial, { headers: { etag: "a", "content-length": "262145" } })],
    ["denied read", () => new Response("private upstream detail", { status: 403 })],
  ] as const)("never replaces or discloses a failed read with %s", async (_, response) => {
    transport.mockImplementationOnce(async () => response()).mockImplementationOnce(async () => response());
    for (const res of [await read(), await save(initial)]) {
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: "storage_unavailable" });
    }
    expect(transport.mock.calls.every(([, init]) => init.method === "GET")).toBe(true);
  });

  it.each([0, 1])("does not acknowledge a failed save from revision %i or expose storage details", async revision => {
    if (revision) stored = { body: JSON.stringify(initial), etag: '"first"' };
    writeError = Response.json({ error: { code: "bad_request", message: token } }, { status: 400 });
    const res = await save({ ...board, revision });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "storage_unavailable" });
  });

  it.each([{ pathname }, { pathname: "other.json", etag: "unexpected" }])(
    "rejects an incomplete or mismatched successful upload response %#", async acknowledgement => {
      writeError = Response.json(acknowledgement);
      const res = await save();
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: "storage_unavailable" });
    },
  );
});
