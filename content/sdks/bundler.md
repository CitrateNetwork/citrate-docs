---
title: Citrate Bundler
codex_slug: /sdks/bundler
tier: public
org_scope: ~
source_kind: authored
source: citrate-bundler/gate/src/server.ts, citrate-bundler/sponsor/src/paymaster.ts, citrate-bundler/Caddyfile, citrate-core/src-tauri/src/lanes/l0/pq_member_account.rs
surfaces: [API-BUNDLER]
audited_against_sha: f4578e3
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-27T03:26:00Z
---

The bundler accepts ERC-4337 v0.7 UserOperations. On TOK1B, Citrate Core uses a hybrid PQAccount and a separate paymaster service. The bundler can accept an operation before the chain includes it. Track the receipt before reporting success.

## Endpoints

| POST endpoint | Accepted JSON-RPC methods |
|---|---|
| `https://bundler.citrate.ai/rpc` | `eth_chainId`, `eth_supportedEntryPoints`, `eth_estimateUserOperationGas`, `eth_sendUserOperation`, `eth_getUserOperationByHash`, `eth_getUserOperationReceipt` |
| `https://bundler.citrate.ai/paymaster` | `pm_getPaymasterStubData`, `pm_getPaymasterData` |

Send one JSON-RPC request per POST. The gate rejects batches and unknown methods. Remove `citrate_getUserAddress` calls. Read the [identity binding](/sdks/identity) and confirm the address against the factory.

A deployment may require a bearer API key. Anonymous access depends on the configured policy, including the account and sponsorship checks. An invalid key fails even where anonymous access is enabled. Keep credentials server-side.

## Check the network

Check chain ID `40204` and [genesis](/chain/genesis) on the chain RPC. Verify that the bundler returns `0x9d0c` for `eth_chainId` and that `eth_supportedEntryPoints` includes the [TOK1B EntryPoint](/chain/addresses), `0x6d4179b8d1e8a0e66eefd1726782aaf7f519019c`. The bundler lacks a block-zero method.

```bash
curl -sS https://bundler.citrate.ai/rpc \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_supportedEntryPoints","params":[]}'
```

## Sponsored operation

1. Core derives the member address from the initial account configuration and factory salt. For a first deployment it includes the factory creation data. For an existing account, verify its runtime code and active configuration. Read the nonce from the EntryPoint.
2. Encode the intended account call. Request `pm_getPaymasterStubData`, estimate gas with `eth_estimateUserOperationGas`, then request `pm_getPaymasterData` for the completed operation. Preserve the required factory data for account verification.
3. Check the returned paymaster address, gas limits and validity window. TOK1B `paymasterData` contains 5,273 bytes after the packed header. Two six-byte timestamps precede the ML-DSA-65 public key and signature. Remove legacy category-byte encoders.
4. Show the user the recipient, value and exact operation for approval. Core combines the co-signer's secp256k1 signature with the member's ML-DSA-65 signature. The identity token cannot authorize a transfer.
5. Persist the sender, nonce, validity window and locally computed UserOperation hash before submission. Call `eth_sendUserOperation` once. Match its hash to the operation you signed.
6. Poll `eth_getUserOperationReceipt` for that hash. Check sender, nonce and `success`. Record the nested transaction hash separately. A null receipt or lost response leaves the outcome unresolved. Reconcile the original operation before considering another transfer.

The [JavaScript candidate](/sdks/js) supports SALT transfers between deployed member accounts with an unchanged sender configuration. Keep initial deployment, recovery and configuration changes in Core. Sponsored execution remains subject to policy and service availability.

## Reconcile a missing acknowledgment

The proposed gate revision reserves receipt access for the exact sponsored operation before forwarding it. A storage failure stops the relay. A lost upstream response leaves the lookup available for seven days. Earlier operations can lack that record, including after an upgrade.

If a receipt lookup returns `null`, times out, or reports `op_hash_not_keyless`, keep the original operation hash. A lookup refusal describes access to the receipt. The operation may already have executed. Use the [JavaScript receipt recovery example](/sdks/js#recover-a-transfer-receipt) to check a bounded range on the chain. Keep credentials on the server.

Match the EntryPoint event to the operation hash, sender, nonce, and sponsor. Record the accepting block, transaction hash, and operation result. Never mark an operation successful from a nonce increase or a successful outer transaction alone.

## Failure modes

| Code | Response |
|---|---|
| `-32600` or `-32601` | Check request size, batching, endpoint and method |
| `-32001` | Check credentials and anonymous policy. For a receipt lookup, reconcile the existing operation before another send |
| `-32003` | If a send lost its upstream response, retain the original hash and check the outcome |
| `-32004` | Surface the explicit refusal and reconcile the operation before further action |
| `-32002` | Inspect the paymaster rejection and verify the current operation |
| `-32005` | Back off and honor service limits |

## Source and verification

See the [bundler gate](https://github.com/CitrateNetwork/citrate-bundler/blob/f4578e3/gate/src/server.ts), [service routes](https://github.com/CitrateNetwork/citrate-bundler/blob/f4578e3/Caddyfile) and [sponsor format](https://github.com/CitrateNetwork/citrate-bundler/blob/f4578e3/sponsor/src/paymaster.ts). Core's `pq_member_account.rs`, `aa_client.rs` and `pq_call.rs` define the client flow. These source references describe integration behavior. Check service availability before enabling submission.
