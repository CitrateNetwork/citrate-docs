import "server-only";
import { BlobPreconditionFailedError, get, head, put } from "@vercel/blob";
import { BOARD_LIMITS, emptyBoard, isBoard, type Board } from "./board";
import { blobCredentials } from "./blob-credentials";

/** Data source: a dedicated private Vercel Blob store, or the existing Upstash
 * store when no mode is configured. Never fall back between stores on error. */
export function boardStore() {
  const mode = process.env.ALMANAC_STORE_MODE;
  if (mode === undefined) return upstashStore();
  if (mode !== "private-blob") return null;
  const credentials = blobCredentials();
  return credentials ? privateBlobStore(credentials) : null;
}

function parseBoard(raw: string) {
  if (Buffer.byteLength(raw) > BOARD_LIMITS.bytes) throw new Error("Invalid stored board");
  const board: unknown = JSON.parse(raw);
  if (!isBoard(board) || board.revision === 0) throw new Error("Invalid stored board");
  return board;
}

// Scope the dedicated store to one environment and trusted branches.
const BOARD_PATH = "almanac/v1/team-board.json";

async function readBlob(stream: ReadableStream<Uint8Array>, size: number) {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let raw = "";
  try {
    if (size > BOARD_LIMITS.bytes) throw new Error("Oversized stored board");
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > BOARD_LIMITS.bytes) throw new Error("Oversized stored board");
      raw += decoder.decode(value, { stream: true });
    }
    return parseBoard(raw + decoder.decode());
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

function privateBlobStore(credentials: NonNullable<ReturnType<typeof blobCredentials>>) {
  async function read() {
    const result = await get(BOARD_PATH, {
      access: "private", ...credentials, useCache: false, abortSignal: AbortSignal.timeout(4000),
    });
    if (result === null) return { board: emptyBoard(), etag: null };
    const { etag, pathname } = result.blob;
    if (result.statusCode !== 200 || pathname !== BOARD_PATH || !etag ||
        etag === "*" || /[\s,]/.test(etag) ||
        (etag.startsWith("W/") && !/^W\/"[^"]+"$/.test(etag))) {
      void result.stream?.cancel().catch(() => {});
      throw new Error("Invalid board metadata");
    }
    return { board: await readBlob(result.stream, result.blob.size), etag };
  }

  return {
    async load() { return (await read()).board; },
    async save(next: Board): Promise<boolean> {
      const { board, etag: observed } = await read();
      if (board.revision + 1 !== next.revision) return false;
      // Compressed private reads can carry a weak cache validator. Ask the
      // storage API for the strong write precondition and require it to identify
      // exactly the version just read. A race at either stage rejects the save.
      let etag = observed;
      if (observed?.startsWith("W/")) {
        const meta = await head(BOARD_PATH, { ...credentials, abortSignal: AbortSignal.timeout(4000) });
        if (meta.pathname !== BOARD_PATH || !meta.etag || meta.etag.startsWith("W/")) {
          throw new Error("Invalid stored version");
        }
        if ("W/" + meta.etag !== observed) return false;
        etag = meta.etag;
      }
      let saved;
      try {
        saved = await put(BOARD_PATH, JSON.stringify(next), {
          access: "private", ...credentials, contentType: "application/json", addRandomSuffix: false,
          abortSignal: AbortSignal.timeout(4000),
          ...(etag === null ? { allowOverwrite: false } : { allowOverwrite: true, ifMatch: etag }),
        });
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError) return false;
        // The SDK has no distinct "already exists" error. Confirm a valid
        // initial write before treating an ambiguous create failure as a race.
        if (etag === null && (await read()).etag !== null) return false;
        throw error;
      }
      if (saved.pathname !== BOARD_PATH || !saved.etag) throw new Error("Save not acknowledged");
      return true;
    },
  };
}

// A version check in the HTTP handler alone would allow two requests to win.
// Compare the exact validated snapshot atomically at Redis before replacing it.
const COMPARE_AND_SET = `
local previous = redis.call("GET", KEYS[1])
if (previous or "") ~= ARGV[1] then return 0 end
redis.call("SET", KEYS[1], ARGV[2])
return 1
`;

function upstashStore() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(url) || !token?.trim()) return null;
  const key = "docs:almanac:team:v1:" + (process.env.VERCEL_ENV || "local");

  const command = async (args: string[]): Promise<unknown> => {
    const response = await fetch(url, {
      method: "POST", cache: "no-store", redirect: "error",
      headers: { authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify(args), signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error("Board storage unavailable");
    const result = await response.json();
    if (result?.error || result?.result === undefined) throw new Error("Invalid storage response");
    return result.result;
  };

  async function read() {
    const raw = await command(["GET", key]);
    if (raw === null) return { raw: "", board: emptyBoard() };
    if (typeof raw !== "string") throw new Error("Invalid stored board");
    return { raw, board: parseBoard(raw) };
  }

  return {
    async load() { return (await read()).board; },
    async save(next: Board): Promise<boolean> {
      const { board, raw } = await read();
      if (board.revision + 1 !== next.revision) return false;
      const result = await command(["EVAL", COMPARE_AND_SET, "1", key, raw, JSON.stringify(next)]);
      if (result !== 0 && result !== 1) throw new Error("Save not acknowledged");
      return result === 1;
    },
  };
}
