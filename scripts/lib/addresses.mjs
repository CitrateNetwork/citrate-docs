// Contract-address pages, one per network, rendered at build time from the canonical address book.
//
// The canonical book is citrate-chain/contracts/addresses/40204.json. It is published byte for byte as
// the npm package @citratelabs/chain-config; this repo installs each network's release under its own
// alias (package.json: "citrate-book-<network>": "npm:@citratelabs/chain-config@<version>"), so the
// build has the book without a chain checkout. A network retired before the package existed is kept as
// a frozen copy of the chain's archived book under content/chain/address-books/. A current network whose
// book no release carries yet is a pinned copy of the chain's root book there too (`book.unpublished`, or
// `book.packagePending` once the release that will carry it is named).
//
// Two book shapes are read. The earlier one has `contracts`, the top-level membership pair and an `aaStack`
// block. The TOK1B one (`bookKind: "tok1b"`) has `contracts`, `genesis`, the block-0 `accounts`,
// `governance` and `emissionPoolHolder`, and no `aaStack` block or membership pair: a contract it does not
// list is not on that network, and the page says so instead of showing an earlier network's address.
//
// content/chain/networks.json is the registry: which networks exist, which one is current, where each
// book comes from, the sha256 of its bytes and its block-0 hash. A book whose bytes or genesis hash do not
// match the registry is refused. Nothing here reaches the network.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

export const REGISTRY = path.join("content", "chain", "networks.json");
export const OUT_DIR = path.join("content", "chain", "_generated");
const ADDR = /^0x[0-9a-fA-F]{40}$/;
const PENDING = /^@citratelabs\/chain-config@\d+\.\d+\.\d+$/;

export const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

export function loadRegistry(root) {
  const file = path.join(root, REGISTRY);
  const reg = JSON.parse(fs.readFileSync(file, "utf8"));
  const nets = reg.networks || [];
  const current = nets.filter((n) => n.status === "current");
  if (current.length !== 1) throw new Error(`${REGISTRY}: needs exactly one current network, found ${current.length}`);
  if (current[0].id !== reg.current) throw new Error(`${REGISTRY}: "current" is ${reg.current} but the current network is ${current[0].id}`);
  const ids = new Set();
  for (const n of nets) {
    if (!/^[a-z0-9-]+$/.test(n.id || "")) throw new Error(`${REGISTRY}: bad network id ${JSON.stringify(n.id)}`);
    if (ids.has(n.id)) throw new Error(`${REGISTRY}: duplicate network id ${n.id}`);
    ids.add(n.id);
    if (!["current", "archived"].includes(n.status)) throw new Error(`${REGISTRY}: ${n.id}: status must be current or archived`);
    if (!n.book || !/^[0-9a-f]{64}$/.test(n.book.sha256 || "")) throw new Error(`${REGISTRY}: ${n.id}: book.sha256 missing`);
    if (!n.book.chainPath) throw new Error(`${REGISTRY}: ${n.id}: book.chainPath missing`);
    if (n.book.unpublished !== undefined && n.book.unpublished !== true) throw new Error(`${REGISTRY}: ${n.id}: book.unpublished must be true or absent`);
    if (n.book.unpublished && (n.book.package || n.book.packagePending)) {
      throw new Error(`${REGISTRY}: ${n.id}: book.unpublished says no release carries this book; it cannot sit next to book.package or book.packagePending`);
    }
    if (n.status === "current" && !n.book.package && !n.book.unpublished && !PENDING.test(n.book.packagePending || "")) {
      throw new Error(`${REGISTRY}: ${n.id}: the current network must come from the published package, or name the pending release in book.packagePending, or say that none is named yet with book.unpublished`);
    }
    if (n.book.packagePending && !PENDING.test(n.book.packagePending)) throw new Error(`${REGISTRY}: ${n.id}: book.packagePending must be @citratelabs/chain-config@x.y.z`);
    if (n.book.chainCommit !== undefined && !/^[0-9a-f]{7,40}$/.test(n.book.chainCommit)) throw new Error(`${REGISTRY}: ${n.id}: book.chainCommit must be a citrate-chain commit id`);
    if (n.codeSnapshot) {
      if (!n.codeSnapshot.file) throw new Error(`${REGISTRY}: ${n.id}: codeSnapshot.file missing`);
      // A probe recorded by this repo (scripts/probe-address-code.mjs) has no chain copy to compare with;
      // it must say so with recordedBy, and it gives way to the chain's own probe once that is committed.
      if (!n.codeSnapshot.chainPath && n.codeSnapshot.recordedBy !== "citrate-docs") {
        throw new Error(`${REGISTRY}: ${n.id}: codeSnapshot needs chainPath, or recordedBy "citrate-docs" for a probe this repo recorded`);
      }
      if (n.codeSnapshot.chainPath && n.codeSnapshot.recordedBy) throw new Error(`${REGISTRY}: ${n.id}: codeSnapshot cannot name both chainPath and recordedBy`);
    }
  }
  return reg;
}

// Read a network's book. Returns the parsed book, its exact bytes, their sha256 and where they came from.
export function resolveBook(net, root) {
  let file;
  let source;
  if (net.book.package) {
    const req = createRequire(path.join(root, "package.json"));
    try {
      file = req.resolve(`${net.book.package}/${net.book.file || "40204.json"}`);
    } catch {
      // The books are npm aliases in package.json; a node_modules installed before an alias was
      // added does not have it. Say so, and keep node's own wording ("Cannot find module '<name>'")
      // so a reader, or the local CI gate when the install ran on a build host, sees the cause.
      throw new Error(`${net.id}: the address book package ${net.book.package} is not installed: run npm ci (Cannot find module '${net.book.package}/${net.book.file || "40204.json"}')`);
    }
    const pkgJson = path.join(path.dirname(file), "..", "package.json");
    const pkg = JSON.parse(fs.readFileSync(pkgJson, "utf8"));
    source = { kind: "npm", package: net.book.package, name: pkg.name, version: pkg.version };
  } else {
    file = path.join(root, net.book.file);
    source = { kind: "vendored", file: net.book.file, ...(net.book.packagePending ? { pending: net.book.packagePending } : {}), ...(net.book.unpublished ? { unpublished: true } : {}) };
  }
  const bytes = fs.readFileSync(file);
  const digest = sha256(bytes);
  if (digest !== net.book.sha256) {
    throw new Error(`${net.id}: book sha256 is ${digest}, the registry pins ${net.book.sha256} (${source.kind === "npm" ? `${source.name}@${source.version}` : source.file})`);
  }
  const book = JSON.parse(bytes.toString("utf8"));
  if (net.genesisHash && book.genesisHash !== net.genesisHash) {
    throw new Error(`${net.id}: book genesisHash is ${book.genesisHash}, the registry says ${net.genesisHash}`);
  }
  return { book, bytes, sha256: digest, source };
}

// The getCode snapshot (citrate-chain verification/address-code.snapshot.json, a read-only eth_getCode
// probe) says which entries had code. It must be for this book.
export function loadSnapshot(net, root, book) {
  if (!net.codeSnapshot) return null;
  const snap = JSON.parse(fs.readFileSync(path.join(root, net.codeSnapshot.file), "utf8"));
  if (snap.book_deployedAt !== book.deployedAt) {
    throw new Error(`${net.id}: getCode snapshot is for book ${snap.book_deployedAt}, the book is ${book.deployedAt}; re-probe and re-sync`);
  }
  if (snap.genesisHash && book.genesisHash && snap.genesisHash !== book.genesisHash) {
    throw new Error(`${net.id}: getCode snapshot is for genesis ${snap.genesisHash}, the book is ${book.genesisHash}`);
  }
  if (snap.chainId !== undefined && snap.chainId !== book.chainId) throw new Error(`${net.id}: getCode snapshot is for chain ${snap.chainId}`);
  return snap;
}

const SECTIONS = [
  ["contracts", "contracts"],
  ["membership", ""],
  ["aaStack", "aaStack"],
  ["precompiles", "precompiles"],
];
// The TOK1B shape. `holder` is the single top-level `emissionPoolHolder` entry.
const TOK1B_SECTIONS = [
  ["contracts", "contracts"],
  ["genesis", "genesis"],
  ["accounts", "accounts"],
  ["governance", "governance"],
  ["holder", ""],
  ["precompiles", "precompiles"],
];

export const isTok1bBook = (book) => book?.bookKind === "tok1b";
const sectionsOf = (book) => (isTok1bBook(book) ? TOK1B_SECTIONS : SECTIONS);

function sectionEntries(book, section) {
  if (section === "membership") {
    return ["CitrateMemberSBT", "MembershipStakeVault"].filter((k) => typeof book[k] === "string").map((k) => [k, book[k]]);
  }
  if (section === "holder") {
    return ["emissionPoolHolder"].filter((k) => typeof book[k] === "string" && ADDR.test(book[k])).map((k) => [k, book[k]]);
  }
  return Object.entries(book[section] || {}).filter(([, v]) => typeof v === "string" && ADDR.test(v));
}

// The key a getCode snapshot uses for an entry: "<book section>.<name>", or the bare name for a top-level
// entry (the earlier membership pair, the TOK1B pool holder).
export function entryKey(book, section, name) {
  const prefix = sectionsOf(book).find(([s]) => s === section)[1];
  return prefix ? `${prefix}.${name}` : name;
}

// Every address the page publishes, with its section.
export function bookAddresses(book) {
  const out = [];
  for (const [section] of sectionsOf(book)) for (const [name, address] of sectionEntries(book, section)) out.push({ section, name, address });
  return out;
}

function table(book, section, codeless, archivedId, heading = "Contract") {
  const rows = sectionEntries(book, section).map(([name, addr]) => {
    const key = entryKey(book, section, name);
    let status;
    if (section === "precompiles") status = "precompile (no code by design)";
    else if (section === "holder") status = "holder address (not a contract)";
    else if (!codeless) status = "not probed";
    else if (codeless.has(key)) status = "**not deployed** (no code)";
    else status = archivedId ? `had code on ${archivedId}` : "deployed";
    return `| \`${name}\` | \`${addr}\` | ${status} |`;
  });
  return `| ${heading} | Address | Status |\n|---|---|---|\n${rows.join("\n")}\n`;
}

// The sections of a TOK1B-shaped book. The earlier network's membership pair and aaStack block are not
// in this book; the page names them as absent so a reader does not go looking for their old addresses.
// Contracts of an earlier network that this book replaces with a versioned successor (ValidatorRegistry ->
// ValidatorRegistryV2). `retiredNames` maps a contract name only a retired network carries to the newest
// retired network that has it. The earlier address is never printed on a current page.
export function supersededContracts(book, retiredNames) {
  if (!retiredNames) return [];
  const out = [];
  for (const name of Object.keys(book.contracts || {}).sort()) {
    const m = /^(.+?)V\d+$/i.exec(name);
    if (m && retiredNames.has(m[1]) && typeof book.contracts[m[1]] !== "string") out.push({ old: m[1], now: name, lastOn: retiredNames.get(m[1]) });
  }
  return out;
}

function tok1bSections(book, codeless, archivedId, retiredNames) {
  const has = (n) => typeof (book.contracts || {})[n] === "string";
  const superseded = archivedId ? [] : supersededContracts(book, retiredNames);
  const supersededTable = superseded.length
    ? `## Superseded contracts

These contracts of an earlier network are replaced on this network by the contract named beside them. The
earlier address is not on this network and is not listed here; it is on the retired network's page.

| Earlier contract | Superseded by | Last on |
|---|---|---|
${superseded.map((r) => `| \`${r.old}\` | \`${r.now}\` | [${r.lastOn}](/chain/addresses/${r.lastOn}) (retired) |`).join("\n")}

`
    : "";
  const list = (names) => names.filter(has).map((n) => `\`${n}\``).join(", ");
  const membership = list(["MemberSBTv2", "CitrateMembershipVerifierV2", "NodeGrantPool", "OrganizationSBT", "AgentSBT"]);
  const accounts = list(["EntryPoint", "SenderCreator", "PQAccount", "PQAccountFactory", "Paymaster", "GuardianRecoveryModule", "GuardianRecoveryModuleV2"]);
  return `## Core contracts

Every contract in block 0 of this network. A contract that is not in this table is not on this network:
the book lists what exists and never a placeholder address.

${table(book, "contracts", codeless, archivedId)}
${supersededTable}## Membership

\`CitrateMemberSBT\` and \`MembershipStakeVault\` are not on this network.${membership ? ` The membership contracts this network does have are in the core table above: ${membership}.` : ""}

## Account abstraction

This book has no \`aaStack\` block. An account contract of an earlier network that the core table does not
list is not on this network.${accounts ? ` The account contracts this network does have are in the core table above: ${accounts}.` : ""}

## Genesis deployer

${table(book, "genesis", codeless, archivedId)}
## Block-0 accounts

The accounts created in block 0, by the name the book gives them.

${table(book, "accounts", codeless, archivedId, "Account")}
${table(book, "holder", codeless, archivedId, "Entry")}
## Governance

${table(book, "governance", codeless, archivedId, "Role")}
## Precompiles

Precompiles are fixed genesis addresses. This table is the book's own \`precompiles\` block; the full set,
including the agent precompiles, which addresses contract code can reach and which are retired on this
network, is on [precompile addresses](/chain/precompile-addresses).

${table(book, "precompiles", codeless, archivedId)}`;
}

const sourceLine = (source, sha) =>
  source.kind === "npm"
    ? `the published package \`${source.name}@${source.version}\` (book sha256 \`${sha.slice(0, 16)}\`)`
    : source.unpublished
      ? `a pinned copy of the chain's root book (\`${source.file}\`, sha256 \`${sha.slice(0, 16)}\`)`
      : source.pending
      ? `a pinned copy of the chain's root book (\`${source.file}\`, sha256 \`${sha.slice(0, 16)}\`; it gives way to \`${source.pending}\` once that is published)`
      : `a frozen copy of the chain's archived book (\`${source.file}\`, sha256 \`${sha.slice(0, 16)}\`)`;

// The citrate-chain commit that last wrote the book, when the registry names it.
const commitNote = (net) => (net.book.chainCommit ? ` (last written at citrate-chain commit \`${net.book.chainCommit}\`)` : "");

export function renderNetworkPage({ registry, net, book, snapshot, source, sha256: sha, slug, retiredNames }) {
  const archived = net.status === "archived";
  const current = registry.networks.find((n) => n.status === "current");
  const codeless = snapshot ? new Set(snapshot.codeless || []) : null;
  // The pool holder is an address with no code by design; it is not counted as an entry that should have code.
  const app = bookAddresses(book).filter((a) => a.section !== "precompiles" && a.section !== "holder");
  const live = codeless ? app.filter((a) => !codeless.has(a.section === "membership" ? a.name : `${a.section}.${a.name}`)).length : null;
  const title = slug === "/chain/addresses" ? "Contract addresses" : `Contract addresses: ${net.id}${archived ? " (retired)" : ""}`;
  const navOrder = slug === "/chain/addresses" ? 5 : 6 + registry.networks.findIndex((n) => n.id === net.id);

  const banner = archived
    ? `> **Retired network.** ${net.id} is no longer the live chain${net.retiredAt ? ` (retired ${net.retiredAt})` : ""}. These addresses are a record. Do not send to them on the live chain: an address with no code accepts a value transfer and strands it. The live addresses are on [Contract addresses](/chain/addresses) (${current.id}).\n\n`
    : "";

  const what = isTok1bBook(book) ? "contract, deployer, block-0 account and governance" : "application, membership and account-abstraction";
  const recorded = snapshot && net.codeSnapshot && net.codeSnapshot.recordedBy === "citrate-docs"
    ? ` This probe was recorded by this site (\`${net.codeSnapshot.file}\`, written by \`scripts/probe-address-code.mjs\` with read-only \`eth_getCode\` calls against ${snapshot.rpc || book.rpcUrl}); the chain repository has not committed its own probe of this network yet.`
    : "";
  const probe = snapshot
    ? `At block ${snapshot.block} (${snapshot.probed_at}), ${live} of the ${app.length} ${what} entries had code on ${net.id}; rows marked **not deployed** had none.${recorded}`
    : `No getCode probe is recorded for this book.`;

  const rootBook = `\`citrate-chain/${current.book.chainPath}\``;
  let programs;
  if (archived) {
    programs = current.book.unpublished
      ? `Programs must not read this record. The live network is ${current.id}; no release of \`@citratelabs/chain-config\` carries its book, and the release on npm today carries a retired network, so read ${rootBook} directly and check its \`genesisHash\`.`
      : current.book.packagePending
        ? `Programs must not read this record. The live network is ${current.id}; its book ships in \`${current.book.packagePending}\`, which is not published yet, and the release on npm today still carries an older network, so until then read ${rootBook} directly and check its \`genesisHash\`.`
        : `Programs must not read this record. The live book is the current release of \`@citratelabs/chain-config\`.`;
  } else if (source.unpublished) {
    programs = `Programs should read the book, not this page. No release of \`@citratelabs/chain-config\` carries this network's book; the release on npm today carries a retired network, so read \`citrate-chain/${net.book.chainPath}\` directly and check its \`genesisHash\`.`;
  } else if (source.pending) {
    programs = `Programs should read the book, not this page. \`${source.pending}\` carries this network's book but is not published yet; the release on npm today is still the previous network's, so until then read \`citrate-chain/${net.book.chainPath}\` directly and check its \`genesisHash\`.`;
  } else {
    programs = `Programs should read the book, not this page: \`npm install @citratelabs/chain-config\` and import
\`contracts\`, \`aaStack\`, \`memberSBT\` and \`genesisHash\` from it.`;
  }

  const networkLinks = registry.networks
    .map((n) => `- [${n.id}](/chain/addresses/${n.id}): ${n.status === "current" ? "current" : `retired${n.retiredAt ? ` ${n.retiredAt}` : ""}`}${n.genesisHash ? `, block 0 \`${n.genesisHash}\`` : ""}`)
    .join("\n");

  return `---
title: ${title}
codex_slug: ${slug}
tier: public
org_scope: ~
source_kind: transcluded
source: citrate-chain/${net.book.chainPath}
surfaces: [CHAIN-addresses]
network: ${net.id}
network_status: ${net.status}
book_sha256: ${sha}
book_deployed_at: ${book.deployedAt}
status: Implemented
created: 2026-09-07T00:00:00Z
author: Citrate team
nav_order: ${navOrder}
---

${banner}These are the contract addresses of network **${net.id}** on chain ${book.chainId} (${book.chainName}).
The page is rendered at build time from ${sourceLine(source, sha)}, which is the canonical federation address
book \`citrate-chain/${net.book.chainPath}\`${commitNote(net)}. The addresses are not copied by hand.${book.genesisHash ? ` The book is for the chain whose block 0 is \`${book.genesisHash}\`. Before you trust any address, check that \`eth_getBlockByNumber("0x0", false)\` on your RPC returns that hash.` : ""}

${archived ? `${probe} The live RPC now serves ${current.id}, so a \`cast code\` check against it says nothing about these rows.` : `${probe} A call to an address with no code returns empty data, and a value transfer to one succeeds and strands the
value, so check the status column before you send anything. Re-check any address yourself with
\`cast code <address> --rpc-url ${book.rpcUrl}\`.`}

${programs} The RPC endpoint is \`${book.rpcUrl}\` and the
genesis deployer ${archived ? "was" : "is"} \`${book.deployer}\`.

## Networks

${networkLinks}

${isTok1bBook(book) ? tok1bSections(book, codeless, archived ? net.id : null, retiredNames) : legacySections(book, codeless, archived ? net.id : null)}`;
}

function legacySections(book, codeless, archivedId) {
  return `## Core contracts

${table(book, "contracts", codeless, archivedId)}
## Membership

The membership soulbound token and stake vault are top-level entries in the book. They are deployed by
nonce rather than through the CREATE2 factory, so their addresses can change at every new genesis; always
read them from the book.

${table(book, "membership", codeless, archivedId)}
## Account abstraction

The Citrate Keyring account stack (ERC-4337). See [the Keyring section](/aa/identity) for how these fit
together.

${table(book, "aaStack", codeless, archivedId)}
## Precompiles

Precompiles are fixed genesis addresses. This table is the book's own \`precompiles\` block; the full set,
including the agent precompiles and which addresses contract code can reach, is on
[precompile addresses](/chain/precompile-addresses).

${table(book, "precompiles", codeless, archivedId)}`;
}

// Every page: the stable /chain/addresses page for the current network, then one page per network.
export function buildPages(root) {
  const registry = loadRegistry(root);
  const retiredNames = absentContractNames(root);
  const pages = [];
  const render = (net, slug, outName) => {
    const r = resolveBook(net, root);
    const snapshot = loadSnapshot(net, root, r.book);
    const content = renderNetworkPage({ registry, net, book: r.book, snapshot, source: r.source, sha256: r.sha256, slug, retiredNames });
    pages.push({ outPath: path.join(root, OUT_DIR, outName), content, net: net.id });
  };
  const current = registry.networks.find((n) => n.status === "current");
  render(current, "/chain/addresses", "addresses.md");
  for (const net of registry.networks) render(net, `/chain/addresses/${net.id}`, `addresses-${net.id}.md`);
  return pages;
}

// Compare every registered book (and its getCode snapshot) with the citrate-chain checkout. A difference
// means the chain has moved on (a new genesis, a re-probe) and the registry has not.
// Where the chain commits its getCode probe of the live book (verification/check_address_code.py --probe).
export const CHAIN_SNAPSHOT_PATH = path.join("verification", "address-code.snapshot.json");

export function chainCrossCheck(root, chainDir) {
  const registry = loadRegistry(root);
  const problems = [];
  for (const net of registry.networks) {
    const r = resolveBook(net, root);
    const chainFile = path.join(chainDir, net.book.chainPath);
    if (!fs.existsSync(chainFile)) {
      problems.push(`${net.id}: citrate-chain has no ${net.book.chainPath}`);
    } else {
      const theirs = sha256(fs.readFileSync(chainFile));
      if (theirs !== r.sha256) problems.push(`${net.id}: the book (${r.sha256.slice(0, 16)}) differs from citrate-chain ${net.book.chainPath} (${theirs.slice(0, 16)})`);
    }
    if (net.codeSnapshot && !net.codeSnapshot.chainPath) {
      // A probe this repo recorded. Once the chain commits its own probe of the same book, use that one.
      const chainSnap = path.join(chainDir, CHAIN_SNAPSHOT_PATH);
      if (fs.existsSync(chainSnap)) {
        const theirs = JSON.parse(fs.readFileSync(chainSnap, "utf8"));
        if (theirs.book_deployedAt === r.book.deployedAt && theirs.genesisHash === r.book.genesisHash) {
          problems.push(`${net.id}: citrate-chain now carries its own getCode probe of this book (${CHAIN_SNAPSHOT_PATH}); set codeSnapshot.chainPath to it, drop recordedBy, and re-sync`);
        }
      }
    } else if (net.codeSnapshot) {
      const snapChain = path.join(chainDir, net.codeSnapshot.chainPath);
      if (!fs.existsSync(snapChain)) problems.push(`${net.id}: citrate-chain has no ${net.codeSnapshot.chainPath}`);
      else {
        const a = JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, net.codeSnapshot.file), "utf8")));
        const b = JSON.stringify(JSON.parse(fs.readFileSync(snapChain, "utf8")));
        if (a !== b) problems.push(`${net.id}: the getCode snapshot ${net.codeSnapshot.file} differs from citrate-chain ${net.codeSnapshot.chainPath}`);
      }
    }
  }
  return problems;
}

// Refresh the vendored inputs from a chain checkout: every getCode snapshot, every frozen archived book,
// and the sha256 pins in the registry. The current network's book comes from the npm package, so its pin
// is set from the installed package and must equal the chain's bytes (chainCrossCheck says so).
export function syncFromChain(root, chainDir) {
  const file = path.join(root, REGISTRY);
  const registry = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const net of registry.networks) {
    if (net.codeSnapshot && net.codeSnapshot.chainPath) fs.copyFileSync(path.join(chainDir, net.codeSnapshot.chainPath), path.join(root, net.codeSnapshot.file));
    if (net.book.package) {
      const req = createRequire(path.join(root, "package.json"));
      net.book.sha256 = sha256(fs.readFileSync(req.resolve(`${net.book.package}/${net.book.file || "40204.json"}`)));
    } else {
      fs.copyFileSync(path.join(chainDir, net.book.chainPath), path.join(root, net.book.file));
      net.book.sha256 = sha256(fs.readFileSync(path.join(root, net.book.file)));
    }
  }
  fs.writeFileSync(file, JSON.stringify(registry, null, 2) + "\n");
  return registry;
}

// Addresses of retired networks that are not in the current network's book: citing one on a hand-written
// page is citing a dead address.
export function retiredAddressIndex(root) {
  const registry = loadRegistry(root);
  const current = new Set();
  const retired = new Map();
  for (const net of registry.networks) {
    const { book } = resolveBook(net, root);
    for (const a of bookAddresses(book)) {
      const al = a.address.toLowerCase();
      if (net.status === "current") current.add(al);
      else if (!retired.has(al)) retired.set(al, { net: net.id, name: a.name });
    }
  }
  for (const a of current) retired.delete(a);
  return { current, retired };
}

export function staleAddressHits(text, current, retired) {
  const hits = [];
  text.split("\n").forEach((line, i) => {
    for (const a of line.match(/0x[0-9a-fA-F]{40}/g) || []) {
      const al = a.toLowerCase();
      if (current.has(al)) continue;
      const r = retired.get(al);
      if (r) hits.push({ line: i + 1, address: a, net: r.net, name: r.name });
    }
  });
  return hits;
}

// Contract names that only a retired network's book carries. A hand-written page that names one describes
// source code, not something on the current network, and must say so (NETWORK_STATUS_NOTE).
export const NETWORK_STATUS_NOTE = /not on the current network/;
// A page that cites a retired precompile address must say it is retired (RETIRED_PRECOMPILE_NOTE).
export const RETIRED_PRECOMPILE_NOTE = /retired on the current network/;

export function absentContractNames(root) {
  const registry = loadRegistry(root);
  const current = new Set();
  const absent = new Map();
  for (const net of registry.networks) {
    const { book } = resolveBook(net, root);
    for (const a of bookAddresses(book)) {
      if (a.section === "precompiles") continue;
      if (net.status === "current") current.add(a.name);
      else if (!absent.has(a.name)) absent.set(a.name, net.id);
    }
  }
  for (const n of current) absent.delete(n);
  return absent;
}

export function absentNameHits(text, names) {
  const hits = [];
  text.split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/`([A-Za-z_][A-Za-z0-9_]*)`/g)) {
      const net = names.get(m[1]);
      if (net) hits.push({ line: i + 1, name: m[1], net });
    }
  });
  return hits;
}
