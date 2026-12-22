/**
 * The precompile table on docs.citrate.ai is generated from citrate-chain (scripts/gen-precompiles.mjs).
 * These tests pin the two tripwires: the generator refuses when the chain, the book and the docs-owned
 * description map disagree, and `--check` fails on drift without writing.
 */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
// @ts-expect-error -- plain ESM helper shared with scripts/gen-precompiles.mjs
import { buildPrecompileRows, parseAgentPin, parseArray, parseRetired, renderPrecompilesMd } from "@/scripts/lib/precompiles.mjs";
// @ts-expect-error -- plain ESM helper shared with scripts/gen-*.mjs
import { parseGenArgs, writeOrCheck } from "@/scripts/lib/gen-cli.mjs";

const ROOT = path.resolve(__dirname, "..");

const modRs = (agent = true) => `
pub const PURE_PRECOMPILE_ADDRESSES: [[u8; 20]; 2] = [
    verify::addresses::TENSOR_COMMIT,          // 0x0107
    x402::addresses::EIP712_VERIFY,            // 0x0200
];
${
  agent
    ? `pub const AGENT_FORK_PRECOMPILE_ADDRESSES: [[u8; 20]; 1] = [
    lora::LORA_APPLY,                    // 0x0112
];`
    : ""
}`;
const forkRs = (pin: string) => `pub const AGENT_PRECOMPILES_PINS: &[(u64, Option<u64>)] = &[(40204, ${pin})];`;
const book = {
  ModelDeploy: "0x0000000000000000000000000000000000000100",
  TensorCommit: "0x0000000000000000000000000000000000000107",
  X402Eip712Verify: "0x0000000000000000000000000000000000000200",
};
const descriptions = {
  MODEL_DEPLOY: { book: "ModelDeploy", family: "Hosted inference", does: "deploy" },
  TENSOR_COMMIT: { book: "TensorCommit", family: "Verification", does: "commit" },
  EIP712_VERIFY: { book: "X402Eip712Verify", family: "x402 payments", does: "eip712" },
  LORA_APPLY: { family: "Agent", does: "lora" },
};
const base = { modRs: modRs(), agentForkRs: forkRs("Some(0)"), bookPrecompiles: book, descriptions, chainId: 40204 };

describe("precompile sources", () => {
  it("parses the chain array element comments and the release pin", () => {
    expect(parseArray(modRs(), "PURE_PRECOMPILE_ADDRESSES").entries).toEqual([
      { name: "TENSOR_COMMIT", value: 0x107 },
      { name: "EIP712_VERIFY", value: 0x200 },
    ]);
    expect(parseArray(modRs(false), "AGENT_FORK_PRECOMPILE_ADDRESSES")).toBeNull();
    expect(parseAgentPin(forkRs("Some(0)"), 40204)).toBe(0);
    expect(parseAgentPin(forkRs("Some(1234)"), 40204)).toBe(1234);
    expect(parseAgentPin(forkRs("None"), 40204)).toBeNull();
    expect(parseAgentPin(forkRs("None"), 1)).toBeUndefined();
    expect(parseAgentPin(null, 40204)).toBeUndefined();
  });

  it("flags a declared length that does not match the elements read", () => {
    const src = modRs().replace("[[u8; 20]; 2]", "[[u8; 20]; 3]");
    expect(() => buildPrecompileRows({ ...base, modRs: src })).toThrow(/declares 3 elements but 2/);
  });

  it("joins chain, book and descriptions; agent precompiles pinned at 0 are active from genesis", () => {
    const { rows, pin } = buildPrecompileRows(base);
    expect(pin).toBe(0);
    expect(rows.map((r: { short: string }) => r.short)).toEqual(["0x0100", "0x0107", "0x0112", "0x0200"]);
    const byName = Object.fromEntries(rows.map((r: { name: string }) => [r.name, r]));
    expect(byName.MODEL_DEPLOY.kind).toBe("hosted");
    expect(byName.MODEL_DEPLOY.reachable).toMatch(/^no/);
    expect(byName.TENSOR_COMMIT.padded).toBe("0x0000000000000000000000000000000000000107");
    expect(byName.LORA_APPLY.active).toMatch(/active from genesis/);
    const md = renderPrecompilesMd({ rows, pin, chainId: 40204, chainName: "Citrate Network", sha: "abcdef12" });
    expect(md).toMatch(/agent precompiles are \*\*active from genesis\*\* on 40204/);
    expect(md).not.toMatch(/\u2014/);
  });

  it("reports an unpinned agent fork honestly", () => {
    const { rows } = buildPrecompileRows({ ...base, agentForkRs: forkRs("None") });
    const lora = rows.find((r: { name: string }) => r.name === "LORA_APPLY");
    expect(lora.reachable).toMatch(/^no/);
    expect(lora.active).toMatch(/not activated/);
  });

  it("fails when the chain has a precompile the description map lacks", () => {
    const { LORA_APPLY: _drop, ...rest } = descriptions;
    expect(() => buildPrecompileRows({ ...base, descriptions: rest })).toThrow(/LORA_APPLY \(0x0112\) has no entry in the description map/);
  });

  it("fails when the book has a precompile the description map lacks", () => {
    const extra = { ...book, ModelTrain: "0x0000000000000000000000000000000000000104" };
    expect(() => buildPrecompileRows({ ...base, bookPrecompiles: extra })).toThrow(/book precompile ModelTrain/);
  });

  it("fails when the description map has an entry the chain and the book lack (chain main without the agent array)", () => {
    let err: (Error & { problems?: string[] }) | undefined;
    try {
      buildPrecompileRows({ ...base, modRs: modRs(false) });
    } catch (e) {
      err = e as Error & { problems?: string[] };
    }
    expect(err?.problems).toEqual([
      "chain mod.rs has no AGENT_FORK_PRECOMPILE_ADDRESSES",
      "description map entry LORA_APPLY is in neither the chain arrays nor the book",
    ]);
  });

  it("fails when the book and the chain disagree on an address", () => {
    const moved = { ...book, TensorCommit: "0x0000000000000000000000000000000000000108" };
    expect(() => buildPrecompileRows({ ...base, bookPrecompiles: moved })).toThrow(/TENSOR_COMMIT: chain says 0x0107, book TensorCommit says 0x0108/);
  });
});

// The chain source as it reads once the TOK1B network exists: two more bridged arrays.
const tok1bModRs = `
pub const PURE_PRECOMPILE_ADDRESSES: [[u8; 20]; 3] = [
    verify::addresses::TENSOR_COMMIT,          // 0x0107
    verify::addresses::INFERENCE_PROOF_VERIFY, // 0x0108
    x402::addresses::EIP712_VERIFY,            // 0x0200
];
pub const AGENT_FORK_PRECOMPILE_ADDRESSES: [[u8; 20]; 1] = [
    lora::LORA_APPLY,                    // 0x0112
];
pub const PQ_PRECOMPILE_ADDRESSES: [[u8; 20]; 2] = [
    mldsa65::MLDSA65_VERIFY,    // 0x0123
    stark_verify::STARK_VERIFY, // 0x0131 (same gate)
];
pub const TOK1B_RETIRED_PRECOMPILE_ADDRESSES: [[u8; 20]; 5] = [
    standard::ECADD.0,                         // 0x06
    standard::ECMUL.0,                         // 0x07
    standard::ECPAIRING.0,                     // 0x08
    KZG_POINT_EVALUATION,                      // 0x0a
    verify::addresses::INFERENCE_PROOF_VERIFY, // 0x0108
];`;
const tok1bBook = {
  ...book,
  Mldsa65Verify: "0x0000000000000000000000000000000000000123",
  StarkVerify: "0x0000000000000000000000000000000000000131",
};
const tok1bDescriptions = {
  ...descriptions,
  INFERENCE_PROOF_VERIFY: { book: "InferenceProofVerify", family: "Verification", does: "proof" },
  MLDSA65_VERIFY: { book: "Mldsa65Verify", family: "Post-quantum verification", does: "mldsa" },
  STARK_VERIFY: { book: "StarkVerify", family: "Post-quantum verification", does: "stark" },
};
const tok1bBase = { modRs: tok1bModRs, agentForkRs: forkRs("Some(0)"), bookPrecompiles: tok1bBook, bookKind: "tok1b", descriptions: tok1bDescriptions, chainId: 40204 };

describe("the TOK1B network's precompile set", () => {
  it("reads the retired array, standard precompiles included", () => {
    expect(parseRetired(tok1bModRs).entries).toEqual([
      { name: "ECADD", value: 0x06 },
      { name: "ECMUL", value: 0x07 },
      { name: "ECPAIRING", value: 0x08 },
      { name: "KZG_POINT_EVALUATION", value: 0x0a },
      { name: "INFERENCE_PROOF_VERIFY", value: 0x108 },
    ]);
    expect(parseRetired(modRs())).toBeNull();
  });

  it("on a TOK1B book the two added precompiles are active from genesis and the retired one is marked retired", () => {
    const { rows, retiredStandard } = buildPrecompileRows(tok1bBase);
    const byName = Object.fromEntries(rows.map((r: { name: string }) => [r.name, r]));
    expect(byName.MLDSA65_VERIFY.short).toBe("0x0123");
    expect(byName.MLDSA65_VERIFY.reachable).toBe("yes");
    expect(byName.MLDSA65_VERIFY.active).toMatch(/active from genesis/);
    expect(byName.STARK_VERIFY.short).toBe("0x0131");
    expect(byName.STARK_VERIFY.active).toMatch(/active from genesis/);
    // The book no longer lists the retired verifier; the row stays, marked retired, and nothing says "yes".
    expect(byName.INFERENCE_PROOF_VERIFY.reachable).toMatch(/^no/);
    expect(byName.INFERENCE_PROOF_VERIFY.active).toMatch(/retired on this network/);
    expect(byName.TENSOR_COMMIT.reachable).toBe("yes");
    expect(retiredStandard).toEqual(["0x06", "0x07", "0x08", "0x0a"]);
    const md = renderPrecompilesMd({ rows, pin: 0, retiredStandard, chainId: 40204, chainName: "Citrate Network", sha: "abcdef12" });
    expect(md).toMatch(/`0x06`, `0x07`, `0x08` and `0x0a` are retired on this network/);
    expect(md).not.toMatch(/`0x01` to `0x09` are unchanged/);
    expect(md).not.toMatch(/\u2014/);
  });

  it("on an older book the same chain source does not claim the added precompiles, and nothing is retired", () => {
    const { rows, retiredStandard } = buildPrecompileRows({ ...tok1bBase, bookKind: undefined, bookPrecompiles: { ...book, InferenceProofVerify: "0x0000000000000000000000000000000000000108" } });
    const byName = Object.fromEntries(rows.map((r: { name: string }) => [r.name, r]));
    expect(byName.MLDSA65_VERIFY.reachable).toMatch(/^no/);
    expect(byName.MLDSA65_VERIFY.active).toMatch(/not on this network/);
    expect(byName.INFERENCE_PROOF_VERIFY.reachable).toBe("yes");
    expect(retiredStandard).toEqual([]);
  });

  it("still refuses a book key the book lacks when the entry is not retired", () => {
    const { TensorCommit: _drop, ...lacking } = tok1bBook;
    expect(() => buildPrecompileRows({ ...tok1bBase, bookPrecompiles: lacking })).toThrow(/TENSOR_COMMIT names book key TensorCommit, which the book does not carry/);
  });

  it("the committed page is the TOK1B set", () => {
    const page = fs.readFileSync(path.join(ROOT, "content/chain/_generated/precompiles.md"), "utf8");
    expect(page).toMatch(/^\| `0x0123` \| `0x0000000000000000000000000000000000000123` \| `MLDSA65_VERIFY` \|.*active from genesis/m);
    expect(page).toMatch(/^\| `0x0131` \| `0x0000000000000000000000000000000000000131` \| `STARK_VERIFY` \|.*active from genesis/m);
    expect(page).toMatch(/^\| `0x0108` .*retired on this network/m);
    expect(page).toMatch(/^\| `0x0130` .*retired on this network/m);
    expect(page).toMatch(/`0x06`, `0x07`, `0x08` and `0x0a` are retired on this network/);
  });
});

describe("--check drift detection", () => {
  it("writeOrCheck passes on identical output, fails on drift, and never writes under --check", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gen-check-"));
    const out = path.join(dir, "page.md");
    fs.writeFileSync(out, "committed\n");
    expect(writeOrCheck({ outPath: out, content: "committed\n", check: true, tag: "t", root: dir })).toBe(0);
    expect(writeOrCheck({ outPath: out, content: "drifted\n", check: true, tag: "t", root: dir })).toBe(1);
    expect(fs.readFileSync(out, "utf8")).toBe("committed\n");
    expect(writeOrCheck({ outPath: out, content: "drifted\n", check: false, tag: "t", root: dir })).toBe(0);
    expect(fs.readFileSync(out, "utf8")).toBe("drifted\n");
  });

  it("parses --chain and --check", () => {
    expect(parseGenArgs(["--check", "--chain", "/x/chain"], ROOT)).toEqual({ chainDir: "/x/chain", check: true });
    expect(parseGenArgs([], ROOT)).toEqual({ chainDir: path.resolve(ROOT, "..", "citrate-chain"), check: false });
    expect(() => parseGenArgs(["--bogus"], ROOT)).toThrow(/unknown argument/);
  });

  it("the CLI fails --check against a chain whose precompiles differ from the committed page, and leaves the page alone", () => {
    const chain = fs.mkdtempSync(path.join(os.tmpdir(), "fake-chain-"));
    fs.mkdirSync(path.join(chain, "core/execution/src/precompiles"), { recursive: true });
    fs.mkdirSync(path.join(chain, "contracts/addresses"), { recursive: true });
    const committed = fs.readFileSync(path.join(ROOT, "content/chain/_generated/precompiles.md"), "utf8");
    // The real description map, a chain that only knows two of its entries: the generator must refuse.
    fs.writeFileSync(path.join(chain, "core/execution/src/precompiles/mod.rs"), modRs());
    fs.writeFileSync(path.join(chain, "core/execution/src/agent_fork.rs"), forkRs("Some(0)"));
    fs.writeFileSync(path.join(chain, "contracts/addresses/40204.json"), JSON.stringify({ chainId: 40204, chainName: "x", precompiles: book }));
    const r = spawnSync(process.execPath, ["scripts/gen-precompiles.mjs", "--chain", chain, "--check"], { cwd: ROOT, encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/has no entry in the description map|in neither the chain arrays nor the book/);
    expect(r.stderr).toMatch(/chain-sync drift against citrate-chain @ /);
    expect(fs.readFileSync(path.join(ROOT, "content/chain/_generated/precompiles.md"), "utf8")).toBe(committed);
  });

  it("the CLI passes --check on a chain matching the committed page and fails when the chain moves", () => {
    const pagePath = path.join(ROOT, "content/chain/_generated/precompiles.md");
    const committed = fs.readFileSync(pagePath, "utf8");
    // Rebuild a consistent fake chain from the committed table itself.
    const rows = [...committed.matchAll(/^\| `(0x[0-9A-F]{4})` \| `0x[0-9a-f]{40}` \| `([A-Z0-9_]+)` \| ([^|]+) \|/gm)].map((m) => ({ short: m[1], name: m[2], family: m[3].trim() }));
    expect(rows.length).toBeGreaterThan(20);
    const sha = /audited_against_sha: (\S+)/.exec(committed)?.[1];
    const lineOf = (short: string) => committed.split("\n").find((l) => l.startsWith(`| \`${short}\` |`)) ?? "";
    const retired = rows.filter((r) => /retired on this network/.test(lineOf(r.short)));
    const hosted = rows.filter((r) => r.family === "Hosted inference");
    const agent = rows.filter((r) => r.family === "Agent");
    const pq = rows.filter((r) => r.family.startsWith("Post-quantum"));
    const pure = rows.filter((r) => r.family !== "Hosted inference" && r.family !== "Agent" && !pq.includes(r));
    const arr = (name: string, rs: typeof rows) => `pub const ${name}: [[u8; 20]; ${rs.length}] = [\n${rs.map((r) => `    m::${r.name}, // ${r.short}`).join("\n")}\n];\n`;
    // The page is the TOK1B set: the fake chain carries the two extra arrays and a TOK1B-kind book.
    expect(pq.length).toBe(2);
    const std = ["ECADD.0, // 0x06", "ECMUL.0, // 0x07", "ECPAIRING.0, // 0x08"].map((l) => `    standard::${l}`).concat("    KZG_POINT_EVALUATION, // 0x0a");
    const retiredArr = `pub const TOK1B_RETIRED_PRECOMPILE_ADDRESSES: [[u8; 20]; ${std.length + retired.length}] = [\n${std.concat(retired.map((r) => `    m::${r.name}, // ${r.short}`)).join("\n")}\n];\n`;
    // @ts-expect-error -- plain ESM data module
    return import("@/scripts/lib/precompile-descriptions.mjs").then(({ PRECOMPILE_DESCRIPTIONS }) => {
      const bookP: Record<string, string> = {};
      for (const r of rows) {
        const b = PRECOMPILE_DESCRIPTIONS[r.name].book;
        if (b && !retired.includes(r)) bookP[b] = "0x" + r.short.slice(2).toLowerCase().padStart(40, "0");
      }
      const pinNow = /active from genesis\*\* \(pinned/.test(committed) ? "Some(0)" : "None";
      const chain = fs.mkdtempSync(path.join(os.tmpdir(), "fake-chain-"));
      fs.mkdirSync(path.join(chain, "core/execution/src/precompiles"), { recursive: true });
      fs.mkdirSync(path.join(chain, "contracts/addresses"), { recursive: true });
      fs.writeFileSync(path.join(chain, "core/execution/src/precompiles/mod.rs"), arr("PURE_PRECOMPILE_ADDRESSES", pure) + arr("AGENT_FORK_PRECOMPILE_ADDRESSES", agent) + arr("PQ_PRECOMPILE_ADDRESSES", pq) + retiredArr);
      fs.writeFileSync(path.join(chain, "contracts/addresses/40204.json"), JSON.stringify({ chainId: 40204, chainName: "Citrate Network", bookKind: "tok1b", precompiles: bookP }));
      // Not a git checkout, so the sha renders as "unknown"; align the committed copy for the comparison.
      const run = (pin: string) => {
        fs.writeFileSync(path.join(chain, "core/execution/src/agent_fork.rs"), forkRs(pin));
        return spawnSync(process.execPath, ["scripts/gen-precompiles.mjs", "--chain", chain, "--check"], { cwd: ROOT, encoding: "utf8" });
      };
      expect(hosted.length).toBeGreaterThan(0);
      fs.writeFileSync(pagePath, committed.replaceAll(sha as string, "unknown"));
      try {
        const same = run(pinNow);
        expect(same.stderr).toBe("");
        expect(same.status).toBe(0);
        const moved = run(pinNow === "None" ? "Some(0)" : "None");
        expect(moved.status).toBe(1);
        expect(moved.stderr).toMatch(/has drifted from the chain sources/);
      } finally {
        fs.writeFileSync(pagePath, committed);
      }
    });
  });

  it("the CLI refuses --check without a chain checkout", () => {
    const r = spawnSync(process.execPath, ["scripts/gen-precompiles.mjs", "--chain", path.join(os.tmpdir(), "no-such-chain-dir"), "--check"], { cwd: ROOT, encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/--check needs a citrate-chain checkout/);
  });
});

describe("call reference and standard precompiles (DOCS-066)", () => {
  it("every description map entry carries a call reference: input, output, gas and the source module", async () => {
    // @ts-expect-error -- plain ESM data module
    const { PRECOMPILE_DESCRIPTIONS } = await import("@/scripts/lib/precompile-descriptions.mjs");
    for (const [name, d] of Object.entries(PRECOMPILE_DESCRIPTIONS) as [string, { call?: Record<string, string> }][]) {
      expect(d.call, name).toBeTruthy();
      for (const k of ["input", "output", "gas", "source"]) {
        expect(typeof d.call![k], `${name}.${k}`).toBe("string");
        expect(d.call![k].length, `${name}.${k}`).toBeGreaterThan(0);
        // A pipe would break the table; an em-dash fails the content lint.
        expect(d.call![k], `${name}.${k}`).not.toMatch(/[|\u2014]/);
      }
      expect(d.call!.source, name).toMatch(/^[a-z0-9_/]+\.rs$/);
    }
  });

  it("renders the call reference only for rows that carry one, and the standard table from the retired array", () => {
    const withCall = { ...tok1bDescriptions, MLDSA65_VERIFY: { ...tok1bDescriptions.MLDSA65_VERIFY, call: { input: "pk, sig", output: "word", gas: "14,000 + 12 per word", source: "mldsa65.rs" } } };
    const { rows, retiredStandard } = buildPrecompileRows({ ...tok1bBase, descriptions: withCall });
    const md = renderPrecompilesMd({ rows, pin: 0, retiredStandard, chainId: 40204, chainName: "Citrate Network", sha: "abcdef12" });
    expect(md).toMatch(/## Call reference/);
    expect(md).toMatch(/^\| `0x0123` \| `MLDSA65_VERIFY` \| pk, sig \| word \| 14,000 \+ 12 per word \| `mldsa65.rs` \|$/m);
    expect(md).not.toMatch(/^\| `0x0107` \| `TENSOR_COMMIT` \| /m);
    expect(md).toMatch(/^\| `0x08` \| BN254 ecPairing \(EIP-197\) \| \*\*retired on this network\*\* \(always fails\) \|$/m);
    expect(md).toMatch(/^\| `0x0a` \| KZG point evaluation \(EIP-4844\) \| \*\*retired on this network\*\*/m);
    expect(md).toMatch(/^\| `0x01` \| ecrecover \| unchanged \|$/m);
    expect(md).toMatch(/no contract on this network can verify a BN254 pairing or a\nKZG proof/);
  });

  it("on an older book the standard table retires nothing and makes no pairing claim", () => {
    const { rows, retiredStandard } = buildPrecompileRows({ ...tok1bBase, bookKind: undefined, bookPrecompiles: { ...book, InferenceProofVerify: "0x0000000000000000000000000000000000000108" } });
    const md = renderPrecompilesMd({ rows, pin: 0, retiredStandard, chainId: 40204, chainName: "Citrate Network", sha: "abcdef12" });
    expect(md).toMatch(/^\| `0x08` \| BN254 ecPairing \(EIP-197\) \| unchanged \|$/m);
    expect(md).not.toMatch(/can verify a BN254 pairing/);
  });

  it("the committed page carries the call reference and retires the BN254 and KZG precompiles", () => {
    const page = fs.readFileSync(path.join(ROOT, "content/chain/_generated/precompiles.md"), "utf8");
    expect(page).toMatch(/^\| `0x0123` \| `MLDSA65_VERIFY` \| .* \| 14,000 \+ 12 per 32-byte word of input \| `mldsa65.rs` \|$/m);
    expect(page).toMatch(/^\| `0x0131` \| `STARK_VERIFY` \| .* \| 350,000 \+ 1 per byte of input \| `stark_verify.rs` \|$/m);
    for (const a of ["0x06", "0x07", "0x08", "0x0a"]) expect(page).toMatch(new RegExp(`^\\| \`${a}\` \\| .* \\| \\*\\*retired on this network\\*\\*`, "m"));
    for (const a of ["0x01", "0x02", "0x03", "0x04", "0x05", "0x09"]) expect(page).toMatch(new RegExp(`^\\| \`${a}\` \\| .* \\| unchanged \\|$`, "m"));
  });
});
