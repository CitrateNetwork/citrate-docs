import { employeeAccess } from "@/lib/auth/employee";
import { BOARD_LIMITS, isBoard } from "@/lib/ecosystem/board";
import { boardStore } from "@/lib/ecosystem/board-store";
import { enforceRateLimitShared } from "@/lib/security/rate-limit";

// Data source: the environment's private Blob or Upstash board. Authenticate every read
// and write before touching storage. Board data never enters page generation.
export const dynamic = "force-dynamic";

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: {
    "Cache-Control": "private, no-store", Vary: "Cookie", "X-Robots-Tag": "noindex",
  } });
}

async function access(req: Request) {
  const employee = await employeeAccess();
  if (employee !== "granted") return reply({ error: employee }, employee === "anonymous" ? 401 : 403);
  const write = req.method === "PUT";
  if (write && req.headers.get("origin") !== new URL(req.url).origin) {
    return reply({ error: "origin_required" }, 403);
  }
  const store = boardStore();
  if (!store) return reply({ error: "storage_unavailable" }, 503);
  const limited = await enforceRateLimitShared(req, write ? "board:save" : "board:read", { limit: write ? 40 : 180 });
  return limited ?? store;
}

export async function GET(req: Request) {
  const store = await access(req);
  if (store instanceof Response) return store;
  try {
    return reply(await store.load());
  } catch {
    return reply({ error: "storage_unavailable" }, 503);
  }
}

// Content-Length alone misses chunked uploads. Count the body bytes before
// decoding and stop at the first chunk beyond the limit.
async function readInput(req: Request): Promise<unknown> {
  const tooLarge = () => reply({ error: "board_too_large" }, 413);
  if (Number(req.headers.get("content-length")) > BOARD_LIMITS.bytes) return tooLarge();
  if (!req.body) return null;
  const reader = req.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let input = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > BOARD_LIMITS.bytes) {
        void reader.cancel().catch(() => {});
        return tooLarge();
      }
      input += decoder.decode(value, { stream: true });
    }
    return JSON.parse(input + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function PUT(req: Request) {
  const store = await access(req);
  if (store instanceof Response) return store;
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ error: "json_required" }, 415);
  }
  const input = await readInput(req);
  if (input instanceof Response) return input;
  if (!isBoard(input) || input.revision === Number.MAX_SAFE_INTEGER) {
    return reply({ error: "invalid_board" }, 400);
  }
  const next = { ...input, revision: input.revision + 1 };
  if (Buffer.byteLength(JSON.stringify(next)) > BOARD_LIMITS.bytes) return reply({ error: "board_too_large" }, 413);
  try {
    if (!await store.save(next)) return reply({ error: "revision_conflict" }, 409);
    return reply(next);
  } catch {
    return reply({ error: "storage_unavailable" }, 503);
  }
}
