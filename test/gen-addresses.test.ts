/**
 * The contract-address pages on docs.citrate.ai are rendered at build time from the canonical
 * address book (citrate-chain/contracts/addresses/40204.json, published byte for byte as
 * @citratelabs/chain-config), one page per network, listed in content/chain/networks.json.
 * These tests pin the tripwires: a book whose bytes or genesis hash differ from the registry pin
 * is refused, a getCode snapshot for another book is refused, every book address reaches its page,
 * a retired network is marked as retired, the committed pages are exactly what the generator
 * renders, the chain cross-check catches a moved book, and hand-written pages citing a retired
 * network's address fail the lint.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  loadRegistry,
  resolveBook,
  loadSnapshot,
  bookAddresses,
  renderNetworkPage,
  buildPages,
  chainCrossCheck,
  staleAddressHits,
  absentContractNames,
  absentNameHits,
  NETWORK_STATUS_NOTE,
  RETIRED_PRECOMPILE_NOTE,
  supersededContracts,
  CHAIN_SNAPSHOT_PATH,
  // @ts-expect-error -- plain ESM helper shared with scripts/gen-addresses.mjs
} from "@/scripts/lib/addresses.mjs";
// @ts-expect-error -- plain ESM script with an exported pure helper
import { probeBook } from "@/scripts/probe-address-code.mjs";

const ROOT = path.resolve(__dirname, "..");
const sha = (b: Buffer | string) => crypto.createHash("sha256").update(b).digest("hex");

type Net = { id: string; status: string; book: { package?: string; file: string; sha256: string; chainPath: string }; genesisHash?: string | null };
type Registry = { chainId: number; current: string; networks: Net[] };

function tmpRoot(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "gen-addr-"));
}

const BOOK = {
  chainId: 40204,
  chainName: "Citrate Network",
  rpcUrl: "https://rpc.citrate.ai",
  deployer: "0x1111111111111111111111111111111111111111",
  deployedAt: "2026-01-01T00:00:00Z",
  genesisHash: "0x" + "ab".repeat(32),
  contracts: { ModelRegistry: "0x2222222222222222222222222222222222222222" },
  aaStack: { EntryPoint: "0x3333333333333333333333333333333333333333" },
  CitrateMemberSBT: "0x4444444444444444444444444444444444444444",
  MembershipStakeVault: "0x5555555555555555555555555555555555555555",
  precompiles: { ModelDeploy: "0x0000000000000000000000000000000000000100" },
};

// The TOK1B network: block-0 hash and the sha256 of the canonical book's bytes
// (citrate-chain contracts/addresses/40204.json).
const TOK1B_GENESIS = "0xe369690404ecbcaeeeca7e9706ee0398e25c8d35e49c9752ff3fa94fdcdff82e";
const TOK1B_BOOK_SHA256 = "1496cef3522f169b6cd517f1ca7e0b8d5286bd2c34e22c7eec079a6337a20655";

// A book in the TOK1B shape: no aaStack block, no top-level membership entries; block-0 accounts,
// governance roles and a non-contract pool holder instead.
const TOK1B_SHAPE = {
  chainId: 40204,
  chainName: "Citrate Network",
  rpcUrl: "https://rpc.citrate.ai",
  deployer: "0x1111111111111111111111111111111111111111",
  deployedAt: "2026-02-02T00:00:00Z",
  genesisHash: "0x" + "ba".repeat(32),
  bookKind: "tok1b",
  contracts: { ModelRegistry: "0x2222222222222222222222222222222222222222", MemberSBTv2: "0x7777777777777777777777777777777777777777" },
  genesis: { ArachnidDeterministicDeployer: "0x8888888888888888888888888888888888888888" },
  accounts: { RESERVE_A: "0x9999999999999999999999999999999999999999", "role:Guardian": "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
  governance: { GOVERNANCE: "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", GUARDIAN: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
  emissionPoolHolder: "0xcccccccccccccccccccccccccccccccccccccccc",
  precompiles: { ModelDeploy: "0x0000000000000000000000000000000000000100" },
};

function vendoredNet(root: string, book: object, over: Partial<Net> = {}): Net {
  const text = JSON.stringify(book, null, 2) + "\n";
  fs.mkdirSync(path.join(root, "books"), { recursive: true });
  fs.writeFileSync(path.join(root, "books/b.json"), text);
  return {
    id: "rX",
    status: "archived",
    book: { file: "books/b.json", sha256: sha(text), chainPath: "contracts/addresses/rX/40204.json" },
    genesisHash: (book as { genesisHash?: string }).genesisHash ?? null,
    ...over,
  };
}

describe("network registry", () => {
  const reg: Registry = loadRegistry(ROOT);

  it("names exactly one current network, and it is the one `current` points at", () => {
    const cur = reg.networks.filter((n) => n.status === "current");
    expect(cur).toHaveLength(1);
    expect(cur[0].id).toBe(reg.current);
    expect(new Set(reg.networks.map((n) => n.id)).size).toBe(reg.networks.length);
  });

  it("sources the current network from the published package, or a pinned copy while its release is pending", () => {
    const cur = reg.networks.find((n) => n.status === "current")! as Net & { book: { packagePending?: string; unpublished?: boolean } };
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    if (cur.book.package) {
      expect(deps[cur.book.package]).toMatch(/^npm:@citratelabs\/chain-config@\d+\.\d+\.\d+$/);
    } else {
      // Until a release is published the page renders from a pinned copy of the chain's root book. The
      // registry names the release that will replace it, or says plainly that none is named yet.
      if (cur.book.unpublished !== true) expect(cur.book.packagePending).toMatch(/^@citratelabs\/chain-config@\d+\.\d+\.\d+$/);
      expect(cur.book.file).toMatch(/^content\/chain\/address-books\//);
    }
  });

  it("the live network is tok1b, rendered from a pinned copy of the chain's root book", () => {
    expect(reg.current).toBe("tok1b");
    const t = reg.networks.find((n) => n.id === "tok1b")! as Net & { book: { packagePending?: string; unpublished?: boolean } };
    expect(t.status).toBe("current");
    expect(t.genesisHash).toBe(TOK1B_GENESIS);
    expect(t.book.chainPath).toBe("contracts/addresses/40204.json");
    expect(t.book.file).toBe("content/chain/address-books/tok1b.json");
    expect(t.book.sha256).toBe(TOK1B_BOOK_SHA256);
    // No chain-config release carries this book, and the registry does not invent a version for one.
    expect(t.book.package).toBeUndefined();
    expect(t.book.packagePending).toBeUndefined();
    expect(t.book.unpublished).toBe(true);
    expect(sha(fs.readFileSync(path.join(ROOT, t.book.file)))).toBe(TOK1B_BOOK_SHA256);
  });

  it("r1007 is archived, still read from the published @citratelabs/chain-config 0.3.0, and r1006 stays archived", () => {
    const r7 = reg.networks.find((n) => n.id === "r1007")! as Net & { retiredAt?: string; book: { packagePending?: string } };
    expect(r7.status).toBe("archived");
    expect(r7.retiredAt).toBe("2026-12-11");
    expect(r7.genesisHash).toBe("0xcf68634502b4fca1e977ac8dd35aa006bb40c04208d5cd55f1c2b508bba96631");
    expect(r7.book.package).toBe("citrate-book-r1007");
    expect(r7.book.chainPath).toBe("contracts/addresses/r1007/40204.root.json");
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    expect({ ...pkg.dependencies, ...pkg.devDependencies }["citrate-book-r1007"]).toBe("npm:@citratelabs/chain-config@0.3.0");
    const r6 = reg.networks.find((n) => n.id === "r1006")!;
    expect(r6.status).toBe("archived");
    expect(r6.book.package).toBe("citrate-book-r1006");
    expect(r6.book.chainPath).toBe("contracts/addresses/r1006/40204.root.json");
  });

  it("refuses a current network that has neither a package nor a pending release", () => {
    const root = tmpRoot();
    fs.mkdirSync(path.join(root, "content/chain"), { recursive: true });
    const bad = JSON.parse(JSON.stringify(reg));
    const cur = bad.networks.find((n: Net) => n.status === "current");
    delete cur.book.package;
    delete cur.book.packagePending;
    delete cur.book.unpublished;
    cur.book.file = "x.json";
    fs.writeFileSync(path.join(root, "content/chain/networks.json"), JSON.stringify(bad));
    expect(() => loadRegistry(root)).toThrow(/published package/);
  });

  it("accepts a current network that says no release is named yet, and refuses that flag next to a package", () => {
    const root = tmpRoot();
    fs.mkdirSync(path.join(root, "content/chain"), { recursive: true });
    const ok = JSON.parse(JSON.stringify(reg));
    const cur = ok.networks.find((n: Net) => n.status === "current");
    delete cur.book.package;
    delete cur.book.packagePending;
    cur.book.file = "x.json";
    cur.book.unpublished = true;
    fs.writeFileSync(path.join(root, "content/chain/networks.json"), JSON.stringify(ok));
    expect(() => loadRegistry(root)).not.toThrow();
    cur.book.package = "citrate-book-x";
    fs.writeFileSync(path.join(root, "content/chain/networks.json"), JSON.stringify(ok));
    expect(() => loadRegistry(root)).toThrow(/unpublished/);
  });

  it("refuses a registry with two current networks", () => {
    const root = tmpRoot();
    fs.mkdirSync(path.join(root, "content/chain"), { recursive: true });
    const bad = { ...reg, networks: reg.networks.map((n) => ({ ...n, status: "current" })) };
    if (bad.networks.length < 2) bad.networks.push({ ...bad.networks[0], id: "rZ" });
    fs.writeFileSync(path.join(root, "content/chain/networks.json"), JSON.stringify(bad));
    expect(() => loadRegistry(root)).toThrow(/exactly one current network/);
  });
});

describe("book resolution", () => {
  it("resolves every registered network and the bytes match the registry pin", () => {
    const reg: Registry = loadRegistry(ROOT);
    for (const net of reg.networks) {
      const r = resolveBook(net, ROOT);
      expect(r.sha256).toBe(net.book.sha256);
      expect(r.book.chainId).toBe(reg.chainId);
      if (net.genesisHash) expect(r.book.genesisHash).toBe(net.genesisHash);
    }
  });

  it("names the fix when a network's npm alias is not installed (a stale node_modules)", () => {
    const root = tmpRoot();
    fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "x", dependencies: {} }));
    const net = { id: "rX", status: "archived", book: { package: "citrate-book-rX", file: "40204.json", sha256: "0".repeat(64), chainPath: "c" } };
    expect(() => resolveBook(net, root)).toThrow(/citrate-book-rX is not installed: run npm ci/);
    expect(() => resolveBook(net, root)).toThrow(/Cannot find module 'citrate-book-rX\/40204\.json'/);
  });

  it("refuses a book whose bytes differ from the sha256 pin", () => {
    const root = tmpRoot();
    const net = vendoredNet(root, BOOK);
    net.book.sha256 = "0".repeat(64);
    expect(() => resolveBook(net, root)).toThrow(/sha256/);
  });

  it("refuses a book whose genesis hash is not the network's", () => {
    const root = tmpRoot();
    const net = vendoredNet(root, BOOK, { genesisHash: "0x" + "cd".repeat(32) });
    expect(() => resolveBook(net, root)).toThrow(/genesisHash/);
  });

  it("refuses a getCode snapshot taken for another book", () => {
    const root = tmpRoot();
    const net = vendoredNet(root, BOOK);
    const snapFile = path.join(root, "books/snap.json");
    fs.writeFileSync(snapFile, JSON.stringify({ chainId: 40204, block: 1, probed_at: "x", book_deployedAt: "2025-01-01T00:00:00Z", codeless: [] }));
    const withSnap = { ...net, codeSnapshot: { file: "books/snap.json", chainPath: "x" } };
    expect(() => loadSnapshot(withSnap, root, BOOK)).toThrow(/snapshot is for book/);
    fs.writeFileSync(snapFile, JSON.stringify({ chainId: 40204, genesisHash: "0x" + "ef".repeat(32), block: 1, probed_at: "x", book_deployedAt: BOOK.deployedAt, codeless: [] }));
    expect(() => loadSnapshot(withSnap, root, BOOK)).toThrow(/genesis/);
  });
});

describe("page rendering", () => {
  const snapshot = { chainId: 40204, block: 9, probed_at: "2026-01-02T00:00:00Z", book_deployedAt: BOOK.deployedAt, codeless: ["aaStack.EntryPoint"] };
  const registry = {
    chainId: 40204,
    current: "rB",
    networks: [
      { id: "rB", status: "current", book: { package: "p", file: "40204.json", sha256: "a".repeat(64), chainPath: "c" } },
      { id: "rA", status: "archived", retiredAt: "2026-11-10", book: { file: "f", sha256: "b".repeat(64), chainPath: "c" } },
    ],
  };
  const source = { kind: "npm", package: "p", name: "@citratelabs/chain-config", version: "9.9.9" };

  it("puts every address in the book on the page, with its getCode status", () => {
    const md = renderNetworkPage({ registry, net: registry.networks[0], book: BOOK, snapshot, source, sha256: "a".repeat(64), slug: "/chain/addresses" });
    for (const a of bookAddresses(BOOK)) expect(md).toContain(a.address);
    expect(md).toMatch(/\| `EntryPoint` \| `0x3333333333333333333333333333333333333333` \| \*\*not deployed\*\* \(no code\) \|/);
    expect(md).toMatch(/^codex_slug: \/chain\/addresses$/m);
    expect(md).toMatch(/^book_deployed_at: 2026-01-01T00:00:00Z$/m);
    expect(md).toContain("@citratelabs/chain-config@9.9.9");
    expect(md).toContain("/chain/addresses/rA");
    expect(md).not.toMatch(/retired network/i);
    expect(md).not.toMatch(/—/);
  });

  it("a current page rendered from a pinned copy says the published package is not this network yet", () => {
    const net = { id: "rB", status: "current", book: { file: "f", sha256: "a".repeat(64), chainPath: "c", packagePending: "@citratelabs/chain-config@9.9.9" } };
    const md = renderNetworkPage({ registry, net, book: BOOK, snapshot, source: { kind: "vendored", file: "f", pending: "@citratelabs/chain-config@9.9.9" }, sha256: "a".repeat(64), slug: "/chain/addresses" });
    expect(md).toContain("@citratelabs/chain-config@9.9.9");
    expect(md).toMatch(/not published yet/);
    expect(md).toMatch(/citrate-chain\/c/);
    expect(md).not.toMatch(/retired network/i);
  });

  it("while the current network's release is pending, a retired page points at the chain's root book, not the npm release", () => {
    const pendingReg = {
      ...registry,
      networks: [
        { id: "rB", status: "current", book: { file: "f", sha256: "a".repeat(64), chainPath: "contracts/addresses/40204.json", packagePending: "@citratelabs/chain-config@9.9.9" } },
        registry.networks[1],
      ],
    };
    const md = renderNetworkPage({ registry: pendingReg, net: pendingReg.networks[1], book: BOOK, snapshot, source: { kind: "vendored", file: "f" }, sha256: "b".repeat(64), slug: "/chain/addresses/rA" });
    expect(md).not.toMatch(/The live book is the current release/);
    expect(md).toContain("@citratelabs/chain-config@9.9.9");
    expect(md).toMatch(/not published yet/);
    expect(md).toContain("citrate-chain/contracts/addresses/40204.json");
  });

  it("the committed retired pages do not send readers to the npm release while it still carries an older network", () => {
    const reg: Registry = loadRegistry(ROOT);
    const cur = reg.networks.find((n) => n.status === "current")! as Net & { book: { packagePending?: string } };
    if (!cur.book.packagePending && !(cur.book as { unpublished?: boolean }).unpublished) return;
    for (const n of reg.networks.filter((x) => x.status === "archived")) {
      const page = fs.readFileSync(path.join(ROOT, `content/chain/_generated/addresses-${n.id}.md`), "utf8");
      expect(page, n.id).not.toMatch(/The live book is the current release/);
      expect(page, n.id).toContain(`citrate-chain/${cur.book.chainPath}`);
    }
  });

  it("renders a TOK1B-shaped book: every address, block-0 accounts and governance, and what is not on this network", () => {
    const net = { id: "rB", status: "current", book: { file: "f", sha256: "a".repeat(64), chainPath: "contracts/addresses/40204.json", unpublished: true } };
    const reg2 = { ...registry, networks: [net, registry.networks[1]] };
    const md = renderNetworkPage({ registry: reg2, net, book: TOK1B_SHAPE, snapshot: null, source: { kind: "vendored", file: "f", unpublished: true }, sha256: "a".repeat(64), slug: "/chain/addresses" });
    const all = bookAddresses(TOK1B_SHAPE);
    expect(all.map((a: { name: string }) => a.name)).toEqual(expect.arrayContaining(["ModelRegistry", "MemberSBTv2", "ArachnidDeterministicDeployer", "RESERVE_A", "role:Guardian", "GOVERNANCE", "emissionPoolHolder", "ModelDeploy"]));
    for (const a of all) expect(md).toContain(a.address);
    expect(md).toMatch(/## Block-0 accounts/);
    expect(md).toMatch(/## Governance/);
    // The earlier network's membership pair and account-abstraction block are absent, and the page says so.
    expect(md).toMatch(/`CitrateMemberSBT` and `MembershipStakeVault` are not on this network/);
    expect(md).toMatch(/has no `aaStack` block/);
    expect(md).toMatch(/not on this network/);
    // No probe is recorded, so no row claims code.
    expect(md).toMatch(/No getCode probe is recorded/);
    expect(md).not.toMatch(/\| deployed \|/);
    // No release carries this book: the page must not send programs to npm, nor name a version.
    expect(md).not.toMatch(/npm install @citratelabs\/chain-config/);
    expect(md).not.toMatch(/chain-config@\d/);
    expect(md).toMatch(/No release of `@citratelabs\/chain-config` carries this network's book/);
    expect(md).toContain("citrate-chain/contracts/addresses/40204.json");
    expect(md).not.toMatch(/—/);
  });

  it("while no release carries the current book, a retired page points at the chain's root book", () => {
    const net = { id: "rB", status: "current", book: { file: "f", sha256: "a".repeat(64), chainPath: "contracts/addresses/40204.json", unpublished: true } };
    const reg2 = { ...registry, networks: [net, registry.networks[1]] };
    const md = renderNetworkPage({ registry: reg2, net: reg2.networks[1], book: BOOK, snapshot, source: { kind: "vendored", file: "f" }, sha256: "b".repeat(64), slug: "/chain/addresses/rA" });
    expect(md).not.toMatch(/The live book is the current release/);
    expect(md).toContain("citrate-chain/contracts/addresses/40204.json");
    expect(md).toMatch(/retired network/i);
  });

  it("an older-shaped book renders the same sections as before (no block-0 accounts table)", () => {
    const md = renderNetworkPage({ registry, net: registry.networks[0], book: BOOK, snapshot, source, sha256: "a".repeat(64), slug: "/chain/addresses" });
    expect(md).toMatch(/## Account abstraction/);
    expect(md).not.toMatch(/## Block-0 accounts/);
    expect(md).not.toMatch(/not on this network/);
  });

  it("marks a retired network as retired and warns against sending to it", () => {
    const md = renderNetworkPage({ registry, net: registry.networks[1], book: BOOK, snapshot, source: { kind: "vendored", file: "f" }, sha256: "b".repeat(64), slug: "/chain/addresses/rA" });
    expect(md).toMatch(/retired network/i);
    expect(md).toMatch(/do not send/i);
    expect(md).toContain("/chain/addresses");
    expect(md).toMatch(/^codex_slug: \/chain\/addresses\/rA$/m);
  });
});

describe("build-time generation", () => {
  it("the committed pages are exactly what the generator renders from the books", () => {
    const pages = buildPages(ROOT);
    const reg: Registry = loadRegistry(ROOT);
    // one stable page for the current network plus one page per registered network
    expect(pages).toHaveLength(reg.networks.length + 1);
    for (const p of pages) {
      expect(fs.existsSync(p.outPath)).toBe(true);
      expect(fs.readFileSync(p.outPath, "utf8")).toBe(p.content);
    }
  });

  it("the stable /chain/addresses page lists the current network's book", () => {
    const reg: Registry = loadRegistry(ROOT);
    const cur = reg.networks.find((n) => n.status === "current")!;
    const { book } = resolveBook(cur, ROOT);
    const page = fs.readFileSync(path.join(ROOT, "content/chain/_generated/addresses.md"), "utf8");
    for (const a of bookAddresses(book)) expect(page).toContain(a.address);
  });

  it("the stable page is the TOK1B network's: its block-0 hash, the canonical book's bytes, no earlier network's address", () => {
    const page = fs.readFileSync(path.join(ROOT, "content/chain/_generated/addresses.md"), "utf8");
    expect(page).toMatch(/^network: tok1b$/m);
    expect(page).toMatch(/^network_status: current$/m);
    expect(page).toMatch(new RegExp(`^book_sha256: ${TOK1B_BOOK_SHA256}$`, "m"));
    expect(page).toContain(`The book is for the chain whose block 0 is \`${TOK1B_GENESIS}\``);
    expect(page).not.toMatch(/retired network\./i);
    const reg: Registry = loadRegistry(ROOT);
    const cur = new Set(bookAddresses(resolveBook(reg.networks.find((n) => n.status === "current")!, ROOT).book).map((a: { address: string }) => a.address.toLowerCase()));
    const onPage = new Set((page.match(/0x[0-9a-fA-F]{40}/g) || []).map((a) => a.toLowerCase()));
    for (const n of reg.networks.filter((x) => x.status === "archived")) {
      for (const a of bookAddresses(resolveBook(n, ROOT).book)) {
        const al = a.address.toLowerCase();
        if (!cur.has(al)) expect(onPage.has(al), `${n.id} ${a.name} ${a.address} on the live page`).toBe(false);
      }
    }
  });

  it("every retired network's page carries the retired banner, r1007 included", () => {
    const reg: Registry = loadRegistry(ROOT);
    const archived = reg.networks.filter((x) => x.status === "archived").map((n) => n.id);
    expect(archived).toContain("r1007");
    for (const id of archived) {
      const page = fs.readFileSync(path.join(ROOT, `content/chain/_generated/addresses-${id}.md`), "utf8");
      expect(page, id).toMatch(/\*\*Retired network\.\*\*/);
      expect(page, id).toMatch(/^network_status: archived$/m);
      expect(page, id).toContain("(tok1b)");
    }
  });

  it("the build regenerates the pages before the content index (prebuild and predev)", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    for (const s of ["prebuild", "predev"]) {
      const cmd: string = pkg.scripts[s];
      const gen = cmd.indexOf("scripts/gen-addresses.mjs");
      expect(gen).toBeGreaterThanOrEqual(0);
      expect(gen).toBeLessThan(cmd.indexOf("scripts/build-content.mjs"));
    }
  });
});

describe("chain cross-check (--check --chain)", () => {
  function fakeChain(reg: Registry): string {
    const chain = tmpRoot();
    for (const net of reg.networks) {
      const src = resolveBook(net, ROOT);
      fs.mkdirSync(path.dirname(path.join(chain, net.book.chainPath)), { recursive: true });
      fs.writeFileSync(path.join(chain, net.book.chainPath), src.bytes);
      const n = net as Net & { codeSnapshot?: { file: string; chainPath?: string } };
      if (n.codeSnapshot && n.codeSnapshot.chainPath) {
        fs.mkdirSync(path.dirname(path.join(chain, n.codeSnapshot.chainPath)), { recursive: true });
        fs.copyFileSync(path.join(ROOT, n.codeSnapshot.file), path.join(chain, n.codeSnapshot.chainPath));
      }
    }
    return chain;
  }

  it("passes against a chain that carries the same books and snapshots", () => {
    const reg: Registry = loadRegistry(ROOT);
    expect(chainCrossCheck(ROOT, fakeChain(reg))).toEqual([]);
  });

  it("fails when the chain's book for the current network has moved (the re-genesis tripwire)", () => {
    const reg: Registry = loadRegistry(ROOT);
    const chain = fakeChain(reg);
    const cur = reg.networks.find((n) => n.status === "current")!;
    fs.writeFileSync(path.join(chain, cur.book.chainPath), JSON.stringify({ ...BOOK, genesisHash: "0x" + "99".repeat(32) }));
    const problems: string[] = chainCrossCheck(ROOT, chain);
    expect(problems.join("\n")).toMatch(new RegExp(`${cur.id}: .*differs from citrate-chain`));
  });

  it("the CLI fails --check against that chain and leaves the pages alone", () => {
    const reg: Registry = loadRegistry(ROOT);
    const chain = fakeChain(reg);
    const cur = reg.networks.find((n) => n.status === "current")!;
    fs.writeFileSync(path.join(chain, cur.book.chainPath), "{}");
    const before = fs.readFileSync(path.join(ROOT, "content/chain/_generated/addresses.md"), "utf8");
    const r = spawnSync(process.execPath, ["scripts/gen-addresses.mjs", "--chain", chain, "--check"], { cwd: ROOT, encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/differs from citrate-chain/);
    expect(fs.readFileSync(path.join(ROOT, "content/chain/_generated/addresses.md"), "utf8")).toBe(before);
  });
});

describe("hand-written pages", () => {
  it("flags an address that belongs to a retired network and not to the current one", () => {
    const current = new Set(["0x2222222222222222222222222222222222222222"]);
    const retired = new Map([["0x6666666666666666666666666666666666666666", { net: "rA", name: "OldThing" }]]);
    const text = "use `0x2222222222222222222222222222222222222222`\nnot 0x6666666666666666666666666666666666666666 any more\n";
    expect(staleAddressHits(text, current, retired)).toEqual([{ line: 2, address: "0x6666666666666666666666666666666666666666", net: "rA", name: "OldThing" }]);
  });

  it("no hand-written content page cites a retired network's address", () => {
    const r = spawnSync(process.execPath, ["scripts/truth-lint.mjs", "--no-fetch"], { cwd: ROOT, encoding: "utf8" });
    expect(r.stderr).not.toMatch(/retired network/);
  });

  it("finds a backticked contract name that only a retired network's book carries", () => {
    const names = new Map([["OldVault", "rA"]]);
    const text = "the `OldVault` holds stake\nOldVault in prose is not matched\n`ModelRegistry` is current\n";
    expect(absentNameHits(text, names)).toEqual([{ line: 1, name: "OldVault", net: "rA" }]);
  });

  it("the earlier network's membership pair and account stack are absent names; the current book's contracts are not", () => {
    const names: Map<string, string> = absentContractNames(ROOT);
    for (const n of ["CitrateMemberSBT", "MembershipStakeVault", "ComputeMarketplace", "WrappedSALT"]) expect(names.has(n), n).toBe(true);
    for (const n of ["ModelRegistry", "InferenceRouter", "MemberSBTv2", "NodeGrantPool", "EntryPoint"]) expect(names.has(n), n).toBe(false);
  });

  it("every content page that names an absent contract carries the network status note", () => {
    const names: Map<string, string> = absentContractNames(ROOT);
    const files: string[] = [];
    const walk = (d: string) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const f = path.join(d, e.name);
        if (e.isDirectory()) {
          if (e.name !== "_generated") walk(f);
        } else if (f.endsWith(".md")) files.push(f);
      }
    };
    walk(path.join(ROOT, "content"));
    let flagged = 0;
    for (const f of files) {
      const raw = fs.readFileSync(f, "utf8");
      if (absentNameHits(raw, names).length === 0) continue;
      flagged++;
      expect(NETWORK_STATUS_NOTE.test(raw), path.relative(ROOT, f)).toBe(true);
    }
    expect(flagged).toBeGreaterThan(0);
  });

  it("every content page that cites a retired precompile address says it is retired on the current network", () => {
    for (const rel of ["content/chain/precompiles.md", "content/chain/precompiles-zkp.md", "content/contracts/compute.md", "content/contracts/models.md"]) {
      const raw = fs.readFileSync(path.join(ROOT, rel), "utf8");
      expect(/0x0108|0x0130/.test(raw), rel).toBe(true);
      expect(RETIRED_PRECOMPILE_NOTE.test(raw), rel).toBe(true);
    }
  });

  it("truth-lint enforces both notes", () => {
    const r = spawnSync(process.execPath, ["scripts/truth-lint.mjs", "--no-fetch"], { cwd: ROOT, encoding: "utf8" });
    expect(r.stderr).not.toMatch(/not on the current network|retired on the current network/);
    const lintSrc = fs.readFileSync(path.join(ROOT, "scripts/truth-lint.mjs"), "utf8");
    expect(lintSrc).toMatch(/absentNameHits/);
    expect(lintSrc).toMatch(/RETIRED_PRECOMPILE_NOTE/);
  });

  it("the contract reference reads the canonical book and checks the deployment before use", () => {
    const raw = fs.readFileSync(path.join(ROOT, "content/contracts/reference.md"), "utf8");
    expect(raw).not.toMatch(/under `aaStack`/);
    expect(raw).not.toMatch(/not yet published to npm|is not published to npm yet/);
    // Point at the chain book directly. A release of the npm package can
    // predate the current deployment even when the chain ID is unchanged.
    expect(raw).not.toContain("@citratelabs/chain-config");
    expect(raw).toContain("https://raw.githubusercontent.com/CitrateNetwork/citrate-chain/main/contracts/addresses/40204.json");
    expect(raw).toContain(".contracts.FederatedRoundLedger");
    expect(raw).toContain("cast chain-id");
    expect(raw).toContain("cast block 0");
    expect(raw).toContain(".genesisHash");
    expect(raw).toContain('cast code "$LEDGER"');
  });
});

describe("getCode probe recorded by this site (DOCS-066)", () => {
  function regWith(root: string, snap: object | undefined): string {
    const text = JSON.stringify(TOK1B_SHAPE, null, 2) + "\n";
    fs.mkdirSync(path.join(root, "content/chain"), { recursive: true });
    fs.writeFileSync(path.join(root, "content/chain/b.json"), text);
    const net: Record<string, unknown> = { id: "rb", status: "current", genesisHash: TOK1B_SHAPE.genesisHash, book: { file: "content/chain/b.json", sha256: sha(text), chainPath: "contracts/addresses/40204.json", unpublished: true } };
    if (snap) net.codeSnapshot = snap;
    fs.writeFileSync(path.join(root, "content/chain/networks.json"), JSON.stringify({ chainId: 40204, current: "rb", networks: [net] }));
    return root;
  }

  it("the registry refuses a snapshot with no chain copy unless it says this site recorded it", () => {
    expect(() => loadRegistry(regWith(tmpRoot(), { file: "s.json" }))).toThrow(/recordedBy/);
    expect(() => loadRegistry(regWith(tmpRoot(), { file: "s.json", chainPath: "x", recordedBy: "citrate-docs" }))).toThrow(/both/);
    expect(() => loadRegistry(regWith(tmpRoot(), { file: "s.json", recordedBy: "someone" }))).toThrow(/recordedBy/);
    expect(() => loadRegistry(regWith(tmpRoot(), { file: "s.json", recordedBy: "citrate-docs" }))).not.toThrow();
  });

  it("the live network carries this site's probe and names the chain commit that wrote its book", () => {
    const reg = loadRegistry(ROOT);
    const t = reg.networks.find((n: { id: string }) => n.id === "tok1b");
    expect(t.codeSnapshot).toEqual({ file: "content/chain/address-books/tok1b.code-snapshot.json", recordedBy: "citrate-docs" });
    expect(t.book.chainCommit).toMatch(/^[0-9a-f]{7,40}$/);
    const snap = JSON.parse(fs.readFileSync(path.join(ROOT, t.codeSnapshot.file), "utf8"));
    expect(snap.recordedBy).toBe("citrate-docs");
    expect(snap.genesisHash).toBe(TOK1B_GENESIS);
    expect(snap.book_deployedAt).toBe(resolveBook(t, ROOT).book.deployedAt);
  });

  it("the live page says who recorded the probe, counts only entries that should have code, and names the commit", () => {
    const page = fs.readFileSync(path.join(ROOT, "content/chain/_generated/addresses.md"), "utf8");
    expect(page).toMatch(/This probe was recorded by this site/);
    expect(page).toMatch(/last written at citrate-chain commit `[0-9a-f]{7,40}`/);
    expect(page).not.toMatch(/No getCode probe is recorded/);
    expect(page).toMatch(/\| `emissionPoolHolder` \| `0x[0-9a-f]{40}` \| holder address \(not a contract\) \|/);
    expect(page).toMatch(/\| `ValidatorRegistryV2` \| `0x[0-9a-f]{40}` \| deployed \|/);
  });

  it("renders a recorded probe: a codeless contract is not deployed, the pool holder is not counted", () => {
    const net = { id: "rB", status: "current", book: { file: "f", sha256: "a".repeat(64), chainPath: "c", unpublished: true, chainCommit: "abcdef12" }, codeSnapshot: { file: "s.json", recordedBy: "citrate-docs" } };
    const reg2 = { chainId: 40204, current: "rB", networks: [net] };
    const snapshot = { chainId: 40204, block: 5, probed_at: "2026-02-03T00:00:00Z", book_deployedAt: TOK1B_SHAPE.deployedAt, rpc: "https://rpc.citrate.ai", recordedBy: "citrate-docs", codeless: ["contracts.ModelRegistry", "emissionPoolHolder"] };
    const md = renderNetworkPage({ registry: reg2, net, book: TOK1B_SHAPE, snapshot, source: { kind: "vendored", file: "f", unpublished: true }, sha256: "a".repeat(64), slug: "/chain/addresses" });
    // 2 contracts + 1 deployer + 2 accounts + 2 governance = 7 entries that should have code; ModelRegistry has none.
    expect(md).toMatch(/6 of the 7 contract, deployer, block-0 account and governance entries had code/);
    expect(md).toMatch(/\| `ModelRegistry` \| `0x2222222222222222222222222222222222222222` \| \*\*not deployed\*\* \(no code\) \|/);
    expect(md).toMatch(/\| `MemberSBTv2` \| `0x7777777777777777777777777777777777777777` \| deployed \|/);
    expect(md).toMatch(/recorded by this site/);
    expect(md).toMatch(/commit `abcdef12`/);
    expect(md).not.toMatch(/—/);
  });

  it("lists a contract replaced by a versioned successor as superseded, never with the earlier address", () => {
    const book = { ...TOK1B_SHAPE, contracts: { ...TOK1B_SHAPE.contracts, ValidatorRegistryV2: "0xdddddddddddddddddddddddddddddddddddddddd" } };
    const retired = new Map([["ValidatorRegistry", "r1007"]]);
    expect(supersededContracts(book, retired)).toEqual([{ old: "ValidatorRegistry", now: "ValidatorRegistryV2", lastOn: "r1007" }]);
    // A successor whose base is still in the book is not superseding anything.
    expect(supersededContracts({ ...book, contracts: { ...book.contracts, ValidatorRegistry: "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee" } }, retired)).toEqual([]);
    const net = { id: "rB", status: "current", book: { file: "f", sha256: "a".repeat(64), chainPath: "c", unpublished: true } };
    const md = renderNetworkPage({ registry: { chainId: 40204, current: "rB", networks: [net] }, net, book, snapshot: null, source: { kind: "vendored", file: "f", unpublished: true }, sha256: "a".repeat(64), slug: "/chain/addresses", retiredNames: retired });
    expect(md).toMatch(/## Superseded contracts/);
    expect(md).toMatch(/\| `ValidatorRegistry` \| `ValidatorRegistryV2` \| \[r1007\]\(\/chain\/addresses\/r1007\) \(retired\) \|/);
  });

  it("the committed live page marks r1007's ValidatorRegistry superseded by ValidatorRegistryV2", () => {
    const page = fs.readFileSync(path.join(ROOT, "content/chain/_generated/addresses.md"), "utf8");
    expect(page).toMatch(/\| `ValidatorRegistry` \| `ValidatorRegistryV2` \| \[r1007\]/);
    const r1007 = resolveBook(loadRegistry(ROOT).networks.find((n: { id: string }) => n.id === "r1007"), ROOT).book;
    expect(page).not.toContain(r1007.contracts.ValidatorRegistry);
  });

  it("the cross-check turns red once the chain commits its own probe of the same book", () => {
    const root = regWith(tmpRoot(), { file: "content/chain/s.json", recordedBy: "citrate-docs" });
    const chain = tmpRoot();
    fs.mkdirSync(path.join(chain, "contracts/addresses"), { recursive: true });
    fs.copyFileSync(path.join(root, "content/chain/b.json"), path.join(chain, "contracts/addresses/40204.json"));
    expect(chainCrossCheck(root, chain)).toEqual([]);
    fs.mkdirSync(path.join(chain, "verification"), { recursive: true });
    fs.writeFileSync(path.join(chain, CHAIN_SNAPSHOT_PATH), JSON.stringify({ chainId: 40204, genesisHash: "0x" + "11".repeat(32), book_deployedAt: "2020-01-01T00:00:00Z", codeless: [] }));
    expect(chainCrossCheck(root, chain)).toEqual([]);
    fs.writeFileSync(path.join(chain, CHAIN_SNAPSHOT_PATH), JSON.stringify({ chainId: 40204, genesisHash: TOK1B_SHAPE.genesisHash, book_deployedAt: TOK1B_SHAPE.deployedAt, codeless: [] }));
    expect(chainCrossCheck(root, chain).join("\n")).toMatch(/now carries its own getCode probe/);
  });

  it("probeBook records codeless entries by their snapshot keys and refuses a malformed getCode result", async () => {
    const codeless = new Set(["0x2222222222222222222222222222222222222222", TOK1B_SHAPE.emissionPoolHolder]);
    const snap = await probeBook(TOK1B_SHAPE, async (a: string) => (codeless.has(a) ? "0x" : "0x6080"), { block: 7, probedAt: "2026-02-03T00:00:00Z", rpc: "https://rpc.citrate.ai" });
    expect(snap.codeless).toEqual(["contracts.ModelRegistry", "emissionPoolHolder"]);
    expect(snap.with_code_count).toBe(6);
    expect(snap.precompiles_codeless_by_design).toBe(1);
    expect(snap.recordedBy).toBe("citrate-docs");
    expect(snap.book_deployedAt).toBe(TOK1B_SHAPE.deployedAt);
    await expect(probeBook(TOK1B_SHAPE, async () => null, { block: 1, probedAt: "x", rpc: "r" })).rejects.toThrow(/unexpected result/);
  });
});
