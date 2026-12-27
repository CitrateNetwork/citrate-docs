---
created: 2026-12-26T23:20:00Z
branch: feat/tok1b-sdk-20261226
author: Codex
status: active
---

# citrate-docs

*Part of the **[Citrate Network](https://citrate.ai)** — own the means of computation. · [Docs](https://docs.citrate.ai) · [Run a node](https://citrate.ai/download) · [Contribute → free membership](https://github.com/CitrateNetwork/.github/blob/main/CONTRIBUTING.md)*
> Citrate Atlas — the documentation webapp for the Citrate Network (the site published at **docs.citrate.ai**): guides, API references, live contract-address pages, and an in-page "Ask Atlas" assistant.

## What it is
`citrate-atlas` is a Next.js app that renders the Citrate docs — tutorials, concept guides,
generated API references, a live contract-address table for chain 40204, and a changelog. It
ships an agentic "Ask Atlas" assistant backed by the Citrate inference gateway (OpenAI-
compatible), an MCP toolbox, and optional grounding in the live knowledge graph. Auth is
OIDC (via citrate-identity) and **fails closed**; a mock auth mode is provided for local
development. It is the human-facing companion to the SDKs and the rest of the stack.

Live site: <https://docs.citrate.ai>.
Depends (at runtime, optionally) on the inference gateway
([citrate-inference-gateway](https://github.com/CitrateNetwork/citrate-inference-gateway)),
identity ([citrate-identity](https://github.com/CitrateNetwork/citrate-identity)), and a
chain RPC ([citrate-chain](https://github.com/CitrateNetwork/citrate-chain)) for the live
sandboxes.

## Prerequisites
```bash
node --version   # Node 20 LTS+ (Next 16 / React 19)
npm --version
```

## Build from source
```bash
git clone https://github.com/CitrateNetwork/citrate-docs.git
cd citrate-docs
npm install
npm run build        # generates content + changelog, then next build; runs bundle/auth gates
npm run typecheck    # tsc --noEmit
npm test             # vitest
```
`prebuild`/`predev` regenerate the changelog and compile the Markdown content set. The
`postbuild` step runs confidentiality + auth-mode + access-clock + MCP-key gates and will
**fail the build** if a confidential doc or an unsafe auth default leaked into the bundle.

## Run locally
```bash
cp .env.example .env.local     # then edit (see Configuration)
npm run dev                    # http://localhost:3000
```
The `dev` script sets `NEXT_PUBLIC_AUTH_MODE=mock ALLOW_MOCK_AUTH=1`, so it boots with the
fixture tier-switcher and needs **no external IdP** — you can browse the docs immediately.

Verify it's up:
```bash
curl -sSf http://localhost:3000 >/dev/null && echo "atlas up on :3000"
```

Production-style run (after `npm run build`):
```bash
npm start                      # next start on :3000 (expects real OIDC env)
```

## Connect it locally  ← the differentiator
Wire Atlas to a local Citrate stack instead of the public services.

1. **Auth** — for pure docs browsing, keep the default local `npm run dev` (mock auth, no
   IdP). To exercise real login, run
   [citrate-identity](https://github.com/CitrateNetwork/citrate-identity) locally and set the
   `OIDC_*` vars to point at it (e.g. `OIDC_ISSUER=http://localhost:4000`), with
   `NEXT_PUBLIC_AUTH_MODE=oidc`.
2. **Ask Atlas → local inference gateway** — run
   [citrate-inference-gateway](https://github.com/CitrateNetwork/citrate-inference-gateway)
   and point Atlas at it:
   ```bash
   CITRATE_INFERENCE_MODE=gateway
   CITRATE_GATEWAY_URL=http://localhost:8080/v1     # note the /v1
   CITRATE_GATEWAY_API_KEY=cgk_...                  # server-only; never NEXT_PUBLIC_
   CITRATE_MODEL_NAME=gemma-4-E4B-it-Q4_K_M
   ```
   Or point at any local OpenAI-compatible server with
   `CITRATE_INFERENCE_MODE=local` + `CITRATE_INFERENCE_URL=http://127.0.0.1:8080/v1`. If the
   backend is unreachable, Ask falls back to a deterministic extractive answer, so the docs
   still respond.
3. **Live sandboxes → local chain** — point the read-only sandboxes at your local devnet
   (chain 40204):
   ```bash
   CITRATE_RPC_URL=http://localhost:8545
   ```
4. **End-to-end check** — `npm run dev`, open `http://localhost:3000`, and ask Ask Atlas a
   question; a grounded answer confirms the gateway wiring.

For the full multi-repo bring-up, see the LOCAL_STACK guide at <https://docs.citrate.ai>.

## Configuration
Copy `.env.example` → `.env.local`. Key variables (full annotated list in `.env.example`):

| Env var | Default | Purpose |
|---------|---------|---------|
| `NEXT_PUBLIC_AUTH_MODE` | `oidc` (prod) / `mock` (via `npm run dev`) | auth mode; `mock` needs `ALLOW_MOCK_AUTH=1` and a non-prod build |
| `OIDC_ISSUER` / `OIDC_JWKS_URL` / `OIDC_CLIENT_ID` | `https://auth.citrate.ai` … | citrate-identity OIDC (required when `oidc`; fails closed if unset) |
| `CITRATE_INFERENCE_MODE` | `gateway` | `gateway` \| `local` \| `onchain` |
| `CITRATE_GATEWAY_URL` | `https://infer.citrate.ai/v1` | Ask Atlas inference backend (append `/v1`) |
| `CITRATE_GATEWAY_API_KEY` | — | `cgk_` bearer key (server-only) |
| `CITRATE_RPC_URL` | `https://rpc.citrate.ai` | chain 40204 RPC for the read-only sandboxes |
| `MCP_API_KEYS` | `{}` (fail-closed → `public`) | HMAC-keyed key→tier map for the MCP toolbox; entries come from `node scripts/mint-mcp-key.mjs` |
| `MCP_KEY_PEPPER` | unset (no key resolves) | server-only HMAC pepper for MCP keys: ≥ 32 chars, ≥ 8 distinct, no padding. A store without a usable pepper fails the build. Mint keys only with `scripts/mint-mcp-key.mjs` |
| `DOCS_TRUST_VERCEL_FORWARDED` | unset | `1` on Vercel only: key the rate limiter on `x-vercel-forwarded-for` |

`.env.example` documents the fail-closed defaults for auth, the MCP key hashing, and the
optional live knowledge-graph (`MEM_*`) wiring.

## SDK and CLI reference

Check out the reviewed JS and Python SDK revisions as siblings of this repository.
Activate the matching Python environment so `python3 -m citrate_sdk.cli --help` works.
Install the SDK with its runtime dependencies. Atlas does not need Sphinx or the retired Python `[docs]` extra.
Run `npm run docs:api`, review the source revisions and examples, then run
`npm run content` and `npm run docs:chain-check`. Commit the [generated reference](content/sdks/_generated/api-reference.md)
with its guides. Builds without sibling SDKs retain the committed page. A failed CLI
invocation with both siblings present stops regeneration so a fallback cannot replace the command list.

## Chain-generated pages
The contract-address pages are rendered at build time (`prebuild` and `predev` run
`scripts/gen-addresses.mjs`) from the canonical address book, one page per network. The precompile page
is generated from a `citrate-chain` checkout and committed (Vercel builds without the chain).

| Page | Generator | Inputs |
|------|-----------|--------|
| `content/chain/_generated/addresses.md` (`/chain/addresses`, the current network) and `addresses-<network>.md` (`/chain/addresses/<network>`, every network) | `npm run docs:addresses` | `content/chain/networks.json`; each network's book from its `@citratelabs/chain-config` npm alias, or a frozen copy of the chain's archived book in `content/chain/address-books/`; the getCode snapshots in `content/chain/address-books/` |
| `content/chain/_generated/precompiles.md` (`/chain/precompile-addresses`) | `npm run docs:precompiles` | `core/execution/src/precompiles/mod.rs`, `core/execution/src/agent_fork.rs`, the book's `precompiles` block |

`content/chain/networks.json` names every network, the one that is current, where its book comes from
(an npm alias, or, for the current network while its chain-config release is not yet published, a pinned
copy of the chain's root book with `book.packagePending` naming that release; the page then tells readers
the npm package is still the previous network's),
the sha256 of the book's bytes and its block-0 hash. The generator refuses a book whose bytes or genesis
hash differ from the registry and a getCode snapshot taken for another book. The address pages are
committed too, and a test fails if they differ from what the generator renders. `truth-lint` fails a
hand-written page that cites an address of a retired network that the current book does not carry.

The only hand-written precompile input is the description map in `scripts/lib/precompile-descriptions.mjs`.
The generator fails if the chain or the book has a precompile the map lacks, or the other way round.
Both generators take `--chain <dir>` (default `../citrate-chain`) and `--check` (fail on drift, write
nothing). Under `--check` with a chain checkout, `gen-addresses` also fails when a registered book or
snapshot differs from the chain's copy, so a new genesis on chain `main` turns it red until this repo
follows. The `chain-sync-check` workflow runs both checks against `CitrateNetwork/citrate-chain` at the
repo variable `CITRATE_CHAIN_REF` (default `main`), on every PR and daily.

The generator reads two book shapes: the earlier one (`contracts`, the top-level membership pair, an
`aaStack` block) and the TOK1B one (`bookKind: "tok1b"`: `contracts`, `genesis`, the block-0 `accounts`,
`governance`, `emissionPoolHolder`). A contract the current book does not list is not on the current
network; the page says so and never shows an earlier network's address in its place. While no chain-config
release carries the current book, its registry entry is a pinned copy of the chain's root book with
`book.unpublished: true` (no version is named until the chain names one), and the page tells readers to
read the chain's root book directly. The chain has not committed a getCode snapshot of the current network (tok1b) yet,
so this repo records one: `npm run docs:probe-addresses` makes read-only `eth_getCode` calls against the book's
RPC (it refuses an RPC whose chain id or block-0 hash is not the book's) and writes
`content/chain/address-books/tok1b.code-snapshot.json`, registered with `"recordedBy": "citrate-docs"` and no
`chainPath`. The page says who recorded the probe. Once the chain commits its own probe of the same book at
`verification/address-code.snapshot.json`, `gen-addresses --check` fails until the registry points
`codeSnapshot.chainPath` at it. `book.chainCommit` names the citrate-chain commit that last wrote a book, and the
page cites it. `truth-lint` also fails a content page that names a contract only a
retired network's book carries, or cites a precompile address retired on the current network, without
saying so.

At a new genesis, once chain-config has published the new book (for example `0.3.0` for r1007), the
chain has archived the old root book, and the new getCode snapshot is on the chain checkout:

```bash
npm install --save-exact 'citrate-book-r1007@npm:@citratelabs/chain-config@0.3.0'
# content/chain/networks.json: add r1007 as "current" (package citrate-book-r1007, its genesisHash and
# chainPath contracts/addresses/40204.json); set r1006 to "archived" with retiredAt and the chainPath
# of the chain's archived r1006 root book; point "current" at r1007
git -C ../citrate-chain fetch origin && git -C ../citrate-chain checkout <genesis-commit-or-main>
npm run docs:addresses -- --sync --chain ../citrate-chain   # snapshots, archived books, sha256 pins, pages
npm run docs:precompiles -- --chain ../citrate-chain
npm run content                                             # rebuild content/_generated/content.ts
npm run docs:chain-check                                    # both --check gates, expect green
```

## Links
- Docs: <https://docs.citrate.ai>
- Depends on: [citrate-identity](https://github.com/CitrateNetwork/citrate-identity) · [citrate-inference-gateway](https://github.com/CitrateNetwork/citrate-inference-gateway) · [citrate-chain](https://github.com/CitrateNetwork/citrate-chain)
- Documents: [citrate-sdk-js](https://github.com/CitrateNetwork/citrate-sdk-js) · [citrate-sdk-python](https://github.com/CitrateNetwork/citrate-sdk-python) · [citrate-sdk-marketplace](https://github.com/CitrateNetwork/citrate-sdk-marketplace)
- Contributing (DCO): `CONTRIBUTING.md` · Security: `SECURITY.md` · License: [`LICENSE`](LICENSE)

## License

Licensed under the Apache License, Version 2.0 (see [`LICENSE`](LICENSE)). This is the open-source infrastructure tier of Citrate's open-core model. The commercial application layer is source-available under BUSL-1.1. Licensor: Citrate Inc.
