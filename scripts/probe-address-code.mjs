#!/usr/bin/env node
// Record a read-only eth_getCode probe of a registered network's address book, for the address pages.
//
// The chain repository commits its own probe of the live book (citrate-chain
// verification/address-code.snapshot.json, written by verification/check_address_code.py --probe). Until it
// has probed the current network, this writes the same shape for that network under
// content/chain/address-books/<network>.code-snapshot.json, marked recordedBy "citrate-docs", and the page
// says who recorded it. `gen-addresses --check` turns red once the chain carries its own probe of the same
// book, so this record gives way to the chain's.
//
// Only JSON-RPC reads are made: eth_chainId, eth_getBlockByNumber("0x0"), eth_blockNumber, eth_getCode.
// The probe refuses an RPC whose chain id or block-0 hash is not the book's.
//
//   node scripts/probe-address-code.mjs [--network <id>] [--rpc <url>]
import fs from "node:fs";
import path from "node:path";
import { loadRegistry, resolveBook, bookAddresses, entryKey } from "./lib/addresses.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--network" || a === "--rpc") {
      const v = argv[++i];
      if (!v) throw new Error(`${a} needs a value`);
      out[a.slice(2)] = v;
    } else throw new Error(`unknown argument: ${a}`);
  }
  return out;
}

async function rpc(url, method, params) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(`${method}: ${JSON.stringify(body.error)}`);
  return body.result;
}

// Build the snapshot from the book and a getCode lookup. Kept pure so the tests can drive it.
export async function probeBook(book, getCode, meta) {
  const entries = bookAddresses(book).filter((a) => a.section !== "precompiles");
  const codeless = [];
  for (const a of entries) {
    const code = await getCode(a.address);
    if (typeof code !== "string" || !/^0x[0-9a-fA-F]*$/.test(code)) throw new Error(`eth_getCode ${a.address}: unexpected result ${JSON.stringify(code)}`);
    if (code.length <= 2) codeless.push(entryKey(book, a.section, a.name));
  }
  codeless.sort();
  return {
    chainId: book.chainId,
    genesisHash: book.genesisHash,
    block: meta.block,
    probed_at: meta.probedAt,
    book_deployedAt: book.deployedAt,
    rpc: meta.rpc,
    recordedBy: "citrate-docs",
    with_code_count: entries.length - codeless.length,
    codeless,
    precompiles_codeless_by_design: bookAddresses(book).filter((a) => a.section === "precompiles").length,
  };
}

async function main() {
  const a = args(process.argv.slice(2));
  const registry = loadRegistry(ROOT);
  const net = registry.networks.find((n) => n.id === (a.network || registry.current));
  if (!net) throw new Error(`no registered network ${a.network}`);
  if (net.status !== "current") throw new Error(`${net.id} is retired: the live RPC serves ${registry.current}, so a probe says nothing about ${net.id}`);
  if (net.codeSnapshot && net.codeSnapshot.chainPath) throw new Error(`${net.id}: the chain's own probe (${net.codeSnapshot.chainPath}) is registered; re-probe there and run gen-addresses --sync`);
  const { book } = resolveBook(net, ROOT);
  const url = a.rpc || book.rpcUrl;
  const chainId = parseInt(await rpc(url, "eth_chainId", []), 16);
  if (chainId !== book.chainId) throw new Error(`RPC chain id ${chainId} is not the book's ${book.chainId}`);
  const block0 = await rpc(url, "eth_getBlockByNumber", ["0x0", false]);
  if (book.genesisHash && (!block0 || block0.hash !== book.genesisHash)) throw new Error(`RPC block 0 is ${block0 && block0.hash}, the book is for ${book.genesisHash}`);
  const block = parseInt(await rpc(url, "eth_blockNumber", []), 16);
  const probedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const snap = await probeBook(book, (addr) => rpc(url, "eth_getCode", [addr, "latest"]), { block, probedAt, rpc: url });
  const rel = (net.codeSnapshot && net.codeSnapshot.file) || path.join("content", "chain", "address-books", `${net.id}.code-snapshot.json`);
  fs.writeFileSync(path.join(ROOT, rel), JSON.stringify(snap, null, 2) + "\n");
  console.log(`[probe-address-code] ${net.id}: ${snap.with_code_count} entries with code, ${snap.codeless.length} without (${snap.codeless.join(", ") || "none"}), block ${block}; wrote ${rel}`);
  if (!net.codeSnapshot) console.log(`[probe-address-code] add "codeSnapshot": { "file": "${rel}", "recordedBy": "citrate-docs" } to ${net.id} in content/chain/networks.json`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(`[probe-address-code] ${e.message}`);
    process.exit(1);
  });
}
