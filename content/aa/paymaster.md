---
title: Paymaster and bundler topology
codex_slug: /aa/paymaster
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/contracts/src/aa/pq/Tok1bVerifyingPaymaster.sol, citrate-bundler/sponsor/src/paymaster.ts
surfaces: [AA-paymaster, SC-aa-paymaster, API-BUNDLER]
audited_against_sha: 8588781c
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

On TOK1B the book's `Paymaster` address points to `Tok1bVerifyingPaymaster`. An off-chain sponsor issues an ML-DSA-65 approval for an eligible operation. The contract checks the approval and limits the cost charged to its EntryPoint deposit. The user must still sign the exact action with the [member account](/aa/contracts).

## Request sponsorship

Use the [bundler reference](/sdks/bundler) for endpoints, request order, receipt handling and recovery from timeouts. The sponsor's `pm_*` methods run at `/paymaster`. The bundler's `eth_*` methods run at `/rpc`. Check the endpoint's chain, supported EntryPoint and paymaster against the active profile.

Estimate gas with the stub response. Request final sponsorship with the completed gas fields before approval. A stub is insufficient for submission. If the intended call or final fields change, request new sponsorship and approval.

## Packed data

Replace legacy category and ECDSA sponsor encoders. The packed v0.7 `paymasterAndData` is 5,325 bytes. The split RPC field `paymasterData` starts at byte 52 and is 5,273 bytes.

| Start offset | Length in bytes | Field |
|---|---|---|
| 0 | 20 | Paymaster address |
| 20 | 16 | Verification gas limit |
| 36 | 16 | Post-operation gas limit |
| 52 | 6 | `validUntil` |
| 58 | 6 | `validAfter` |
| 64 | 1,952 | Sponsor ML-DSA-65 public key |
| 2,016 | 3,309 | Sponsor signature |

## Failure modes

Check `paused()`, `maxCostPerOp()` and the returned validity window. The contract checks the key against `sponsorPkHash` and verifies the signature under the `citrate-paymaster/v1` context. Invalid signatures, expired approval, insufficient deposit or service policy can prevent execution. A deployed paymaster does not guarantee sponsorship. Keep the requested action pending until the original receipt is reconciled.

## Source and verification

[Paymaster contract](https://github.com/CitrateNetwork/citrate-chain/blob/8588781c/contracts/src/aa/pq/Tok1bVerifyingPaymaster.sol) and [sponsor serialization](https://github.com/CitrateNetwork/citrate-bundler/blob/dfec9f9/sponsor/src/paymaster.ts).
