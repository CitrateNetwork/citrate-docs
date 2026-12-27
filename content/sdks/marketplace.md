---
title: Marketplace SDK
codex_slug: /sdks/marketplace
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-marketplace/src/contracts.ts, citrate-sdk-marketplace/src/client.ts, citrate-sdk-marketplace/src/generated/network.json, citrate-sdk-marketplace/src/x402.ts
surfaces: [SDK-MKT-client, SDK-MKT-x402, SDK-MKT-account, SDK-MKT-abi]
audited_against_sha: d7092e4
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-27T00:00:00Z
---

Use the **unreleased `@citratelabs/marketplace-sdk 0.3.0-rc.1` candidate** to check marketplace availability and decode contract events. Start with the [read-only availability check](/sdks/tutorials/post-a-marketplace-job). No signing key is required.

## Install

Use a clean, reviewed `citrate-sdk-marketplace` candidate checkout. Build and pack locally.

```bash
npm ci --ignore-scripts
bash scripts/pack-release.sh
```

The script cleans the generated `dist` directory, builds for release and checks that the package contains the JavaScript and TypeScript entry points without source maps. Use the resulting archive directly. A fresh directory pack can run the development build again.

The release workflow selects `rc` for release candidates, `next` for other prereleases and `latest` for stable versions by default. Prereleases cannot use `latest`.

In the consuming project install the verified tarball and viem.

```bash
npm install --save-exact /path/to/citratelabs-marketplace-sdk-0.3.0-rc.1.tgz viem@2.56.0
```

## Contract availability

Four contracts used by the SDK are **not on the current network**. The current [address book](/chain/addresses) lists two of the six bindings. Check deployed code before calling either one.

| Binding in `TESTNET_ADDRESSES` | Contract | TOK1B |
|---|---|---|
| `modelRegistry` | `ModelRegistry` | Address in book |
| `inferenceRouter` | `InferenceRouter` | Address in book |
| `pricingOracle` | `ComputePricingOracle` | `null` |
| `computeMarketplace` | `ComputeMarketplace` | `null` |
| `computePoolTraining` | `ComputePoolTraining` | `null` |
| `bulkComputeGateway` | `BulkComputeGateway` | `null` |

### Migrating from 0.1

Check each binding independently. Provider discovery can run with `inferenceRouter` alone. Keep profile fields unavailable when `computeMarketplace` is absent. Treat a successful empty provider list separately from a network error.

### MarketplaceClient

Supply a viem public client. Confirm chain ID `40204` and call `verifyNetwork()` to compare block zero to `EXPECTED_GENESIS_HASH`. `listProviders(modelHash)` targets `InferenceRouter`. A successful read can return no providers.

Use `ABSENT_ON_THIS_NETWORK` to hide unavailable features. For example, `estimateCost` needs the missing pricing oracle and throws `NotOnThisNetworkError`. Display “price unavailable” and stop the job flow. Never substitute an earlier address, a zero address or another contract such as `WorkMarket`.

### X402Client

Paid [inference gateway](/sdks/inference-gateway) routes are not deployed. `X402Client` is usable for development against a separately configured payment service. Disable automatic signing against public endpoints. Inspect the chain, token, recipient and spend limit before enabling any payment flow.

An `X402Client` needs a nonempty `allowedRecipients` list and a `maxTotalWei` limit in addition to per-payment settings. Get these from a trusted approval policy. Never infer approval from the HTTP challenge. Creating a new client for each request resets its cumulative accounting. Persist the remaining budget separately if it must survive new clients or restarts.

### Account integration

Remove direct job submission from a browser account from TOK1B integrations. [Hybrid account support](/sdks/bundler) cannot supply a missing marketplace contract.

### ABIs and calldata builders

`postJobCalldata` and the training and credit helpers encode data offline. `parseJobEvents`, `parseTrainingEvents` and `parseCreditsEvents` take `(logs, expectedEmitter)`. Supply the expected emitter from the verified deployment record. Skip parsing when the binding is absent. Verify the source network, emitting contract and receipt before treating decoded logs as evidence.

## Source and verification

Review `src/contracts.ts`, `src/client.ts` and `src/generated/network.json` in the candidate. The [SDK source](https://github.com/CitrateNetwork/citrate-sdk-marketplace/tree/d7092e4/src) traces these addresses to `citrate-chain/contracts/addresses/40204.json`.
