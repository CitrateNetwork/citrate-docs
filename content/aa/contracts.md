---
title: Account-abstraction contracts
codex_slug: /aa/contracts
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/contracts/src/aa/pq/, citrate-core/src-tauri/src/lanes/l0/pq_member_account.rs
surfaces: [SC-aa-wallet, SC-aa-factory, SC-aa-paymaster, SC-aa-validators, SC-aa-guardian]
audited_against_sha: 8588781c
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

The current testnet uses hybrid PQAccounts. Start with the [TOK1B address book](/chain/addresses) and `citrate-cli network doctor`. The [CLI](/chain/cli) checks the network identity, sync state and code presence at the four account contracts.

## Contracts

| Book entry | Role | Check before use |
|---|---|---|
| `PQAccountFactory` | Predicts, creates and initializes an ERC-1167 clone | Compare `implementation()` to the book and `getAddress(cfg, userSalt)` to the expected account |
| `PQAccount` | Implementation of the member account | Compare deployed clone code and `currentConfigHash()` to the expected state |
| `EntryPoint` | ERC-4337 v0.7 validation and execution | Check the bundler's supported EntryPoints and read the account nonce |
| `Paymaster` | Verifies the sponsor's ML-DSA-65 approval | Check the [paymaster](/aa/paymaster), validity window and gas budget |

## Address and deployment

`PQAccountFactory.getAddress` depends on the original config hash, user salt, implementation and factory. Core starts members with one ML-DSA-65 public key hash and one secp256k1 co-signer, threshold one, zero salt and no guardians. A hybrid signer must supply both signatures.

Core can include `createAccount(cfg, userSalt)` as factory data with a first operation. A predicted address may have no code. Confirm the deployment using the receipt and a fresh code read. Later rotations change the active configuration without moving the account.

## Migration from Kernel

Remove UUID-derived addresses, deployment permits and passkey-only operation encoders from the TOK1B path. For an existing account, check [Identity's binding](/sdks/identity), deployment and current signer configuration. Do not attempt to recover a previous network's account by using its address on this network.

The [JavaScript SDK](/sdks/js) supports a limited transfer flow for deployed member accounts. Use Core for [first deployment](/core/membership) and [guardian setup](/core/recovery-guardians). Follow the [bundler reference](/sdks/bundler) to distinguish submission, inclusion and execution.

## Source and verification

See [PQAccount and its factory](https://github.com/CitrateNetwork/citrate-chain/tree/8588781c/contracts/src/aa/pq) and Core's `src-tauri/src/lanes/l0/pq_member_account.rs` at `b382e6c6`.
