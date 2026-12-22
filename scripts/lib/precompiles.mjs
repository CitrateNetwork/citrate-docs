// Pure logic behind scripts/gen-precompiles.mjs, kept free of I/O so test/gen-precompiles.test.ts can
// drive it with fixtures (the one reader, RETIRED_PRECOMPILE_SHORTS, serves the content lint). Inputs:
//   - citrate-chain core/execution/src/precompiles/mod.rs: PURE_PRECOMPILE_ADDRESSES (bridged into the EVM
//     at every height) and AGENT_FORK_PRECOMPILE_ADDRESSES (bridged from the agent fork height). Each
//     element line reads `module::path::NAME, // 0xNNNN`.
//   - citrate-chain core/execution/src/agent_fork.rs: AGENT_PRECOMPILES_PINS, the release pin per chain id.
//   - the address book's `precompiles` block (name -> padded address), which also lists the hosted
//     inference family that is not bridged.
//   - the docs-owned description map (scripts/lib/precompile-descriptions.mjs).
//   - on the TOK1B network (the book's `bookKind` is "tok1b"): PQ_PRECOMPILE_ADDRESSES, bridged from block
//     0 on that network only, and TOK1B_RETIRED_PRECOMPILE_ADDRESSES, the addresses that always fail
//     there. On a book of an earlier network neither applies. Both arrays are optional in the chain source.

import { readFileSync } from "node:fs";
import { STANDARD_PRECOMPILES } from "./precompile-descriptions.mjs";
const fsRead = (f) => readFileSync(f, "utf8");

export const ARRAYS = {
  PURE_PRECOMPILE_ADDRESSES: "pure",
  AGENT_FORK_PRECOMPILE_ADDRESSES: "agent",
};

// Optional arrays: a chain ref from before the TOK1B network does not have them.
export const PQ_ARRAY = "PQ_PRECOMPILE_ADDRESSES";
export const RETIRED_ARRAY = "TOK1B_RETIRED_PRECOMPILE_ADDRESSES";

const shortOf = (n) => "0x" + n.toString(16).toUpperCase().padStart(4, "0");
const paddedOf = (n) => "0x" + n.toString(16).padStart(40, "0");

// Parse one `pub const NAME: [[u8; 20]; N] = [ ... ];` array. Returns null when the array is absent.
export function parseArray(src, arrayName) {
  const re = new RegExp(`pub const ${arrayName}\\s*:\\s*\\[\\[u8;\\s*20\\];\\s*(\\d+)\\]\\s*=\\s*\\[([\\s\\S]*?)\\];`);
  const m = re.exec(src);
  if (!m) return null;
  const declared = Number(m[1]);
  const entries = [];
  const errors = [];
  for (const raw of m[2].split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    const em = /^([A-Za-z_][\w:]*)\s*,\s*\/\/\s*0x([0-9A-Fa-f]{1,4})\b/.exec(line);
    if (!em) {
      errors.push(`${arrayName}: cannot read element line "${line}" (expected \`path::NAME, // 0xNNNN\`)`);
      continue;
    }
    const name = em[1].split("::").pop();
    entries.push({ name, value: parseInt(em[2], 16) });
  }
  if (entries.length !== declared && errors.length === 0) {
    errors.push(`${arrayName}: declares ${declared} elements but ${entries.length} were read`);
  }
  return { entries, errors };
}

// Parse TOK1B_RETIRED_PRECOMPILE_ADDRESSES. Its elements also name standard precompiles
// (`standard::ECADD.0, // 0x06`). Returns null when the array is absent.
export function parseRetired(src) {
  const re = new RegExp(`pub const ${RETIRED_ARRAY}\\s*:\\s*\\[\\[u8;\\s*20\\];\\s*(\\d+)\\]\\s*=\\s*\\[([\\s\\S]*?)\\];`);
  const m = re.exec(src);
  if (!m) return null;
  const declared = Number(m[1]);
  const entries = [];
  const errors = [];
  for (const raw of m[2].split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    const em = /^([A-Za-z_][\w:]*)(?:\.0)?\s*,\s*\/\/\s*0x([0-9A-Fa-f]{1,4})\b/.exec(line);
    if (!em) {
      errors.push(`${RETIRED_ARRAY}: cannot read element line "${line}" (expected \`path::NAME, // 0xNN\`)`);
      continue;
    }
    entries.push({ name: em[1].split("::").pop(), value: parseInt(em[2], 16) });
  }
  if (entries.length !== declared && errors.length === 0) errors.push(`${RETIRED_ARRAY}: declares ${declared} elements but ${entries.length} were read`);
  return { entries, errors };
}

// The release pin for `chainId`: undefined when absent (no pin table, or the chain id is not in it),
// null for `None`, a number for `Some(h)`.
export function parseAgentPin(src, chainId) {
  if (!src) return undefined;
  const m = /AGENT_PRECOMPILES_PINS\s*:[^=]*=\s*&\[([\s\S]*?)\];/.exec(src);
  if (!m) return undefined;
  const re = /\(\s*(\d+)\s*,\s*(None|Some\(\s*(\d+)\s*\))\s*\)/g;
  let e;
  while ((e = re.exec(m[1]))) {
    if (Number(e[1]) === Number(chainId)) return e[3] === undefined ? null : Number(e[3]);
  }
  return undefined;
}

function activation(kind, pin, tok1b) {
  if (kind === "pq") {
    return tok1b
      ? { reachable: "yes", active: "**active from genesis** on this network" }
      : { reachable: "no, not on this network", active: "not on this network" };
  }
  if (kind === "pure") return { reachable: "yes", active: "bridged at every height" };
  if (kind === "hosted") return { reachable: "no, not bridged into the EVM", active: "node-hosted only" };
  if (pin === 0) return { reachable: "yes", active: "**active from genesis** (pinned at height 0)" };
  if (typeof pin === "number") return { reachable: "yes, from the fork height", active: `from block ${pin} (pinned)` };
  if (pin === null) return { reachable: "no, fork not activated", active: "not activated (pin is None)" };
  return { reachable: "no, fork not pinned", active: "no pin for this chain at this chain ref" };
}

// Join the sources into table rows. Throws one Error listing every inconsistency.
export function buildPrecompileRows({ modRs, agentForkRs, bookPrecompiles, bookKind, descriptions, chainId }) {
  const errors = [];
  const tok1b = bookKind === "tok1b";
  const chain = new Map(); // name -> { value, kind }
  for (const [arrayName, kind] of Object.entries(ARRAYS)) {
    const parsed = parseArray(modRs, arrayName);
    if (!parsed) {
      errors.push(`chain mod.rs has no ${arrayName}`);
      continue;
    }
    errors.push(...parsed.errors);
    for (const { name, value } of parsed.entries) {
      if (chain.has(name)) errors.push(`chain lists ${name} twice`);
      chain.set(name, { value, kind });
    }
  }
  const pqParsed = parseArray(modRs, PQ_ARRAY);
  if (pqParsed) {
    errors.push(...pqParsed.errors);
    for (const { name, value } of pqParsed.entries) {
      if (chain.has(name)) errors.push(`chain lists ${name} twice`);
      chain.set(name, { value, kind: "pq" });
    }
  } else if (tok1b) errors.push(`chain mod.rs has no ${PQ_ARRAY}, and the book is the TOK1B network's`);
  // Retired addresses apply on the TOK1B network only.
  const retiredParsed = parseRetired(modRs);
  if (retiredParsed) errors.push(...retiredParsed.errors);
  else if (tok1b) errors.push(`chain mod.rs has no ${RETIRED_ARRAY}, and the book is the TOK1B network's`);
  const retired = new Map(tok1b && retiredParsed ? retiredParsed.entries.map((e) => [e.name, e.value]) : []);
  const pin = parseAgentPin(agentForkRs, chainId);

  const book = bookPrecompiles || {};
  const byBookName = new Map();
  for (const [key, d] of Object.entries(descriptions)) if (d.book) byBookName.set(d.book, key);

  for (const name of chain.keys()) {
    if (!descriptions[name]) errors.push(`chain precompile ${name} (${shortOf(chain.get(name).value)}) has no entry in the description map`);
  }
  for (const bookName of Object.keys(book)) {
    if (!byBookName.has(bookName)) errors.push(`book precompile ${bookName} (${book[bookName]}) has no entry in the description map`);
  }

  const rows = [];
  for (const [name, d] of Object.entries(descriptions)) {
    const c = chain.get(name);
    const inBook = d.book !== undefined && Object.prototype.hasOwnProperty.call(book, d.book);
    // A retired precompile is no longer in the book; its row stays, marked retired.
    // So is one bridged only on the TOK1B network, on a book of an earlier network.
    if (d.book !== undefined && !inBook && !(c && retired.has(name)) && !(c && c.kind === "pq" && !tok1b)) {
      errors.push(`description map entry ${name} names book key ${d.book}, which the book does not carry`);
    }
    if (!c && !inBook) {
      errors.push(`description map entry ${name} is in neither the chain arrays nor the book`);
      continue;
    }
    let value;
    if (inBook) {
      const addr = String(book[d.book]).toLowerCase();
      if (!/^0x0{36}[0-9a-f]{4}$/.test(addr)) {
        errors.push(`book precompile ${d.book} has a non-canonical address ${book[d.book]}`);
        continue;
      }
      value = parseInt(addr.slice(-4), 16);
      if (c && c.value !== value) {
        errors.push(`${name}: chain says ${shortOf(c.value)}, book ${d.book} says ${shortOf(value)}`);
      }
    }
    if (c) value = c.value;
    const kind = c ? c.kind : "hosted";
    const act = retired.has(name)
      ? { reachable: "no, always fails", active: "**retired on this network** (always fails)" }
      : activation(kind, pin, tok1b);
    rows.push({ name, short: shortOf(value), padded: paddedOf(value), value, family: d.family, does: d.does, call: d.call || null, kind, book: inBook ? d.book : null, retired: retired.has(name), ...act });
  }
  // Retired addresses that are not Citrate precompiles (standard ones), for the page's prose.
  const rowNames = new Set(rows.map((r) => r.name));
  const retiredStandard = [...retired].filter(([n]) => !rowNames.has(n)).sort((a, b) => a[1] - b[1]).map(([, v]) => "0x" + v.toString(16).padStart(2, "0"));
  const seen = new Map();
  for (const r of rows) {
    if (seen.has(r.value)) errors.push(`${r.name} and ${seen.get(r.value)} share ${r.short}`);
    seen.set(r.value, r.name);
  }
  if (errors.length) {
    const err = new Error(`precompile sources disagree:\n  - ${errors.join("\n  - ")}`);
    err.problems = errors;
    throw err;
  }
  rows.sort((a, b) => a.value - b.value);
  return { rows, pin, retiredStandard };
}

const listOf = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs.join(""));

export function renderPrecompilesMd({ rows, pin, retiredStandard = [], chainId, chainName, sha }) {
  const pq = rows.filter((r) => r.kind === "pq" && r.reachable === "yes");
  const retiredRows = rows.filter((r) => r.retired);
  const networkText =
    pq.length || retiredRows.length || retiredStandard.length
      ? `\n${pq.length ? `On this network ${listOf(pq.map((r) => `\`${r.short}\``))} ${pq.length > 1 ? "are" : "is"} bridged from block 0 (\`PQ_PRECOMPILE_ADDRESSES\`). ` : ""}${retiredRows.length ? `${listOf(retiredRows.map((r) => `\`${r.short}\``))} ${retiredRows.length > 1 ? "are" : "is"} retired on this network (\`TOK1B_RETIRED_PRECOMPILE_ADDRESSES\`): a call to a retired address always fails.` : ""}\n`
      : "";
  const standardText = retiredStandard.length
    ? `Of the standard Ethereum precompiles, ${listOf(retiredStandard.map((a) => `\`${a}\``))} are retired on this network and always fail; the others are unchanged and not listed.`
    : `The standard\nEthereum precompiles at \`0x01\` to \`0x09\` are unchanged and not listed.`;
  const agent = rows.filter((r) => r.kind === "agent");
  const pinText =
    pin === 0
      ? `The ${agent.length} agent precompiles are **active from genesis** on ${chainId}: the release pin \`AGENT_PRECOMPILES_PINS\` sets their fork height to 0.`
      : typeof pin === "number"
        ? `The ${agent.length} agent precompiles activate at block ${pin} on ${chainId} (release pin \`AGENT_PRECOMPILES_PINS\`).`
        : `The ${agent.length} agent precompiles are not activated on ${chainId} at this chain ref (release pin \`AGENT_PRECOMPILES_PINS\` is ${pin === null ? "`None`" : "absent"}); until they are, a contract call to them does not reach the precompile.`;
  const table = rows
    .map((r) => `| \`${r.short}\` | \`${r.padded}\` | \`${r.name}\` | ${r.family} | ${r.does} | ${r.reachable} | ${r.active} |`)
    .join("\n");
  const withCall = rows.filter((r) => r.call);
  const callTable = withCall.length
    ? `
## Call reference

Input layout, output and gas for each address, as the chain source parses and charges them (the module is
named under Source, in \`core/execution/src/precompiles/\`). A "Q16 tensor" is the canonical tensor format in
\`tensor_format.rs\`: a rank byte (0 to 4), the shape as big-endian u32 values, a dtype byte, then the data, with
each Q16.16 element an 8-byte little-endian i64. Where the output says "an error", the call frame fails: a
contract's \`STATICCALL\` returns 0, and a top-level \`eth_call\` returns JSON-RPC error -32000. A zero word is a
successful call that returns 32 zero bytes. Gas is the precompile's own charge, on top of the transaction's
intrinsic gas. The hosted inference rows describe the node's own interface: contract code cannot reach those
addresses (see "From contracts" above), and a retired row is listed for its old layout only.

| Address | Name | Input | Output | Gas | Source |
|---|---|---|---|---|---|
${withCall.map((r) => `| \`${r.short}\` | \`${r.name}\` | ${r.call.input} | ${r.call.output} | ${r.call.gas} | \`${r.call.source}\` |`).join("\n")}
`
    : "";
  const retiredStd = new Set(retiredStandard);
  const standardTable = `
## Standard Ethereum precompiles

The standard set is served by the EVM's own Cancun precompiles, except where this network retires an address.${
    retiredStd.has("0x08") && retiredStd.has("0x0a")
      ? ` A retired address is registered to fail every call, so no contract on this network can verify a BN254 pairing or a
KZG proof.`
      : ""
  }

| Address | Name | On ${chainId} |
|---|---|---|
${STANDARD_PRECOMPILES.map(([v, n]) => {
    const a = "0x" + v.toString(16).padStart(2, "0");
    return `| \`${a}\` | ${n} | ${retiredStd.has(a) ? "**retired on this network** (always fails)" : "unchanged"} |`;
  }).join("\n")}
`;
  return `---
title: Precompile addresses
codex_slug: /chain/precompile-addresses
tier: public
org_scope: ~
source_kind: transcluded
source: citrate-chain/core/execution/src/precompiles/mod.rs
surfaces: [CHAIN-precompile-addresses]
audited_against_sha: ${sha}
status: Implemented
created: 2026-10-04T00:00:00Z
author: Citrate team
nav_order: 6
---

This is the canonical list of Citrate precompile addresses on chain ${chainId} (${chainName}). It is generated
from the chain source at commit \`${sha}\`: the bridged sets \`PURE_PRECOMPILE_ADDRESSES\` and
\`AGENT_FORK_PRECOMPILE_ADDRESSES\` in \`core/execution/src/precompiles/mod.rs\`, the release pin in
\`core/execution/src/agent_fork.rs\`, and the \`precompiles\` block of the address book
(\`contracts/addresses/40204.json\`). Only the one-line descriptions are written by hand. Precompiles are fixed
addresses and do not move across re-rolls.

${pinText}
${networkText}
"From contracts" says whether contract code can call the address. The hosted inference family is served by the
node and is not bridged into the EVM, so a contract call to it does not reach the model runtime. ${standardText} For how to call these, see
[precompiles](/chain/precompiles).

| Address | Padded address | Name | Family | What it does | From contracts | Activation on ${chainId} |
|---|---|---|---|---|---|---|
${table}
${callTable}${standardTable}`;
}

// The Citrate precompile addresses the committed page marks as retired on the current network
// (`0x0108`-style), for the content lint. Reads the generated page, so it needs no chain checkout.
export function RETIRED_PRECOMPILE_SHORTS(root) {
  const file = `${root}/content/chain/_generated/precompiles.md`;
  let text = "";
  try {
    text = fsRead(file);
  } catch {
    return [];
  }
  return [...text.matchAll(/^\| `(0x[0-9A-F]{4})` \|.*retired on this network/gm)].map((m) => m[1]);
}
