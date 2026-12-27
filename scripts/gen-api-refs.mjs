#!/usr/bin/env node
// Generated SDK API reference (DEVX-S4). Extracts the exported public surface + doc summaries
// from the SDK sources (siblings under citrate-labs/) and the CLI help, and emits ONE Atlas
// content page at content/sdks/_generated/api-reference.md. It lives under _generated/, which
// both build-content.mjs and content-lint.mjs skip, so it is machine-owned and lint-exempt;
// build-content.mjs explicitly re-includes it in the nav. Run docs:api in a reviewed sibling workspace.
import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LABS = path.resolve(ROOT, "..");
const JS = path.join(LABS, "citrate-sdk-js");
const PY = path.join(LABS, "citrate-sdk-python");
const OUT = path.join(ROOT, "content", "sdks", "_generated", "api-reference.md");

function read(p) {
  return fs.readFileSync(p, "utf8");
}
function sha(repo) {
  try { return execSync("git rev-parse --short HEAD", { cwd: repo }).toString().trim(); } catch { return "unknown"; }
}
function summary(doc) {
  const paragraph = doc.split("\n").map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .join("\n").trim().split(/\n\s*\n|\n@/)[0].replace(/\s+/g, " ");
  return paragraph.split(/\.\s+/)[0].replace(/\.$/, "").replace(/ \(PBA-[\w-]+(?: twin)?\)/g, "")
    .replaceAll("``", "`").replaceAll(" — ", " / ");
}

// ── JS: /** doc */ export <kind> Name ──────────────────────────────────────────
function jsSymbols(file) {
  const src = read(file);
  const out = [];
  // The doc-comment body must not contain */ (single comment, no backtracking across comments),
  // and must be immediately followed by the export it documents.
  const re = /\/\*\*((?:(?!\*\/)[\s\S])*?)\*\/\s*export\s+(?:async\s+)?(function|class|interface|type|const|enum)\s+(\w+)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    if (m[3].startsWith("_")) continue;
    out.push({ kind: m[2], name: m[3], summary: summary(m[1]) });
  }
  // Client classes can have a file-level introduction instead of adjacent JSDoc.
  for (const [, name] of src.matchAll(/^export class (\w+Client)\b/gm)) {
    if (!out.some((s) => s.name === name)) out.push({ kind: "class", name });
  }
  return out;
}

// Python declarations can span several lines. Parse without importing the package.
function pySymbols(file) {
  const script = `
import ast, json, sys
tree = ast.parse(sys.stdin.read())
print(json.dumps([
  dict(name=node.name, kind="class" if isinstance(node, ast.ClassDef) else "def",
       doc=ast.get_docstring(node) or "")
  for node in tree.body
  if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))
  and not node.name.startswith("_")
]))`;
  const rows = execFileSync("python3", ["-c", script], { input: fs.readFileSync(file), encoding: "utf8" });
  return JSON.parse(rows).map(({ kind, name, doc }) => ({ kind, name, summary: summary(doc) }));
}

// Use reader-facing labels where the source comment is an internal change history.
const labels = {
  IdentityClient: "Authenticate users and verify paired first-party grants",
  GatewayClient: "Call hosted inference through the OpenAI-compatible gateway",
  GatewayError: "Failure reported by the inference gateway client",
  MemoryError: "Memory client or gateway failure",
  IdentityError: "Identity client request failure",
  IdTokenError: "ID token verification failure",
  Pkce: "PKCE verifier and challenge",
  create_pkce: "Create a verifier and its S256 challenge",
  challenge_from_verifier: "Derive the S256 challenge from a PKCE verifier",
  WalletPredictionError: "Legacy wallet address prediction failure",
  UserInfo: "User profile returned by the identity provider",
  CapabilitySet: "Capabilities available to a principal",
  capabilities: "Resolve the baseline capabilities for a tier",
  ROLE_CAPABILITIES: "Additional capabilities granted to explicitly recognized roles",
  DeployPermit: "Legacy factory deployment permit",
  TokenSet: "Verified tokens with the detached signature for a first-party grant",
};

function section(title, symbols) {
  if (!symbols.length) return "";
  const rows = symbols.map((s) => `| \`${s.name}\` | ${s.kind} | ${(labels[s.name] || s.summary || "").replaceAll("|", "&#124;")} |`).join("\n");
  return `\n### ${title}\n\n| Symbol | Kind | Summary |\n|---|---|---|\n${rows}\n`;
}

function cliHelp() {
  const help = execSync("python3 -m citrate_sdk.cli --help", { cwd: PY }).toString().trim();
  if (!help) throw new Error("Python CLI help returned empty output");
  return "\n### citrate (Python)\n\n```text\n" + help + "\n```\n";
}

// Guard: if the sibling SDK repos are absent (e.g. an isolated Vercel/CI checkout of
// citrate-docs only), do NOT overwrite the committed api-reference.md with an empty one.
// The page is generated locally / in a siblings-present CI and committed; build-content
// consumes the committed copy.
if (!fs.existsSync(path.join(JS, "src", "index.ts")) || !fs.existsSync(path.join(PY, "citrate_sdk"))) {
  console.log("[gen-api-refs] sibling SDK repos not present; keeping the committed api-reference.md.");
  process.exit(0);
}

const jsSha = sha(JS), pySha = sha(PY);
if ([jsSha, pySha].includes("unknown")) throw new Error("Cannot determine SDK source revisions");

let body = `---
title: SDK API reference (generated)
codex_slug: /sdks/api-reference
tier: public
org_scope: ~
source_kind: transcluded
source: scripts/gen-api-refs.mjs
status: Implemented
created: 2026-07-26T00:00:00Z
author: generated
branch: main
---

These selected symbols and CLI help come from the **unreleased TOK1B candidates**
listed below. See [Identity](/sdks/identity), [entitlements](/sdks/entitlements),
[JavaScript](/sdks/js), [Python](/sdks/python) and the [Rust CLI](/chain/cli) for usage.
Legacy wallet predictions require a compatible older factory. Use the member helpers for TOK1B.

Sources: \`citrate-sdk-js@${jsSha}\`, \`citrate-sdk-python@${pySha}\`.

## JavaScript, @citratelabs/sdk
`;

body += section("identity", [
  ...jsSymbols(path.join(JS, "src/identity/pkce.ts")),
  ...jsSymbols(path.join(JS, "src/identity/jwt.ts")),
  ...jsSymbols(path.join(JS, "src/identity/client.ts")).filter((s) => s.name !== "DeployPermit"),
]);
body += section("aa", jsSymbols(path.join(JS, "src/aa/member.ts")));
body += section("memory", jsSymbols(path.join(JS, "src/memory/client.ts")));
body += section("Legacy identity wallets", [
  ...jsSymbols(path.join(JS, "src/identity/wallet.ts")),
  ...jsSymbols(path.join(JS, "src/identity/client.ts")).filter((s) => s.name === "DeployPermit"),
]);
body += section("entitlements", jsSymbols(path.join(JS, "src/entitlements/capabilities.ts")));
body += section("gateway", jsSymbols(path.join(JS, "src/gateway/client.ts")));

body += `\n## Python, citrate-labs-sdk\n`;
// Some helpers, including build_siwe_message, are only exported by their defining module.
for (const module of ["pkce", "jwt", "client"]) {
  body += section(`citrate_sdk.identity.${module}`, pySymbols(path.join(PY, `citrate_sdk/identity/${module}.py`)));
}
body += section("citrate_sdk.memory", pySymbols(path.join(PY, "citrate_sdk/memory.py")));
body += section("Legacy Python wallets", pySymbols(path.join(PY, "citrate_sdk/identity/wallet.py")));
body += section("citrate_sdk.entitlements", pySymbols(path.join(PY, "citrate_sdk/entitlements.py")));
body += section("citrate_sdk.gateway", pySymbols(path.join(PY, "citrate_sdk/gateway.py")));

body += `\n## Command line\n` + cliHelp();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, body);
const jsCount = (body.match(/\| `/g) || []).length;
console.log(`[gen-api-refs] wrote ${path.relative(ROOT, OUT)} (${jsCount} symbols; js@${jsSha} py@${pySha})`);
