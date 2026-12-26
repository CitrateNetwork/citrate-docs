---
title: JSON-RPC reference
codex_slug: /chain/rpc
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/core/api/src/{eth_rpc.rs,server.rs,node_rpc.rs,explorer_rpc.rs,ai_rpc.rs,economics_rpc.rs,eth_subscriptions.rs}
surfaces: [CHAIN-rpc-eth, CHAIN-rpc-citrate, CHAIN-rpc-ai, CHAIN-rpc-econ]
audited_against_sha: 8588781c
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

Send JSON-RPC 2.0 requests by HTTP POST to `https://rpc.citrate.ai` for the public testnet or `http://127.0.0.1:8545` for a local node. [Try a request](/chain/tutorials/call-citrate-rpc) with curl or use the [RPC sandbox](/sandboxes/rpc).

## Request and response

```json
{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}
```

```json
{"jsonrpc":"2.0","id":1,"result":"0x9d0c"}
```

Match responses by `id` and check for `error` before reading `result`. Ethereum quantities use hexadecimal strings. Native methods can also return JSON numbers. For example, `eth_blockNumber` returns a hex string and `chain_getHeight` returns a number.

Testnet uses chain ID `40204` (`0x9d0c`). Before choosing a contract or signing a transaction, compare the node's genesis hash with the [network address book](/chain/addresses).

## Reference

Use `[]` for methods with no arguments.

### Ethereum-compatible (`eth_*`)

| Method | Params | Result |
|---|---|---|
| `eth_chainId` | `[]` | Chain ID |
| `eth_blockNumber` | `[]` | Latest stored height |
| `eth_getBlockByNumber` | `[blockTag, includeTxs]` | Block or `null` |
| `eth_getBlockByHash` | `[hash, includeTxs]` | Block or `null` |
| `eth_getTransactionByHash` | `[hash]` | Transaction or `null` |
| `eth_getTransactionReceipt` | `[hash]` | Receipt or `null` while unavailable |
| `eth_getBalance` | `[address, blockTag]` | Balance in base units |
| `eth_getCode` | `[address, blockTag]` | Runtime bytecode |
| `eth_getStorageAt` | `[address, slot, blockTag]` | Storage word |
| `eth_getTransactionCount` | `[address, blockTag]` | Account nonce |
| `eth_call` | `[txObject, blockTag]` | Return bytes from a simulated call |
| `eth_estimateGas` | `[txObject]` | Estimated gas units |
| `eth_gasPrice` | `[]` | Gas price |
| `eth_feeHistory` | `[blockCount, newestBlock, percentiles]` | Fee history |
| `eth_getLogs` | `[filterObject]` | Matching [event logs](/contracts/tutorials/interact-read-only) |
| `eth_sendRawTransaction` | `[signedBytes]` | Transaction hash |

On TOK1B, ordinary externally owned accounts cannot submit general transfers or contract creation via `eth_sendRawTransaction`. See the [sponsored UserOperation flow](/sdks/bundler) and [CLI migration guide](/chain/cli).

Use `"latest"` for current state. For block lookups on a node observing checkpoints without enforcing them, `"safe"` and `"finalized"` can resolve to genesis. State reads at an older anchor can fail. Check `citrate_getFinalityStatus` before choosing a [confirmation policy](/chain/consensus).

### Chain and DAG (`chain_*`, `citrate_*`)

| Method | Params | Result |
|---|---|---|
| `citrate_nodeIdentity` | `[]` | Chain ID, genesis hash, node version, fingerprints and sync state |
| `chain_getHeight` | `[]` | Latest stored height |
| `chain_getTips` | `[]` | Current tip hashes |
| `citrate_getDagStats` | `[]` | Tip set, applied tip, stored height, block count and GhostDAG parameters |
| `citrate_getGhostdagData` | `[blockHash]` | Header, selected-chain membership and available merge-set records, or `null` |
| `citrate_executedHead` | `[]` | Applied block number and hash for log queries |
| `citrate_getFinalityStatus` | `[]` | Checkpoint mode, enforcement, finalized and pending checkpoints, interval and vote depth |

Use `selectedTip.hash` from `citrate_getDagStats` to [follow the selected path](/chain/tutorials/read-the-dag). During sync the node can store blocks ahead of the tip it has applied.

### Economics (`citrate_*`)

| Method | Params | Result |
|---|---|---|
| `citrate_getToken` | `[]` | Token name, symbol, decimals, configured supply and `totalMinted: null` |
| `citrate_getEconomicState` | `[]` | Supply, gas price, stake and treasury state when available |
| `citrate_gasPrice` | `[]` | Base gas price |
| `citrate_getStakedBalance` | `[address]` | Staked balance |
| `citrate_getReputationScore` | `[address]` | Reputation score |

Token metadata has defaults. An endpoint without an economics manager returns `-32601` for `citrate_getEconomicState`. A configured manager can return `result.error` before it has a state snapshot. See [network economics](/chain/economics).

### Model registry and previews

| Method | Params | Result |
|---|---|---|
| `citrate_listModels` | `[null, 10]` for ten summaries, or `[owner, 10]` | `{ "models": [...] }` with `id`, `model_id`, `owner`, `name` and string `version` |
| `citrate_getModel` | `[modelId]` with a 32-byte hex ID | `{ "model": {...} }` or `null` |
| `citrate_runInference` | `{"model_id": modelId, "input": input}` | Synchronous preview output, encoding and execution details |

Keep the owner slot even when filtering only by limit. A malformed positional list can silently lose both filters. A model detail has numeric state `version` and separate string `metadata.version`. Usage fees are decimal strings. See the [JavaScript](/sdks/js) and [Python](/sdks/python) mappings.

Unsigned previews can only reach public models. The selected node receives the input. Operator-only registration and updates require separate authorization.

### AI (`citrate_*`)

These methods send inputs to the node's model service. Use an endpoint you trust with the text you supply.

| Method | Params | Result |
|---|---|---|
| `citrate_getTextEmbedding` | `["text"]` or `[["a","b"]]` | One vector for one text, an array of vectors for multiple texts |
| `citrate_semanticSearch` | `[query, documents, topK]` | Documents ranked by cosine similarity |
| `citrate_chatCompletion` | `[prompt, maxTokens, temperature]` | Chat completion |

Each embedding or search request accepts up to 256 inputs or documents. To check whether a federated training round was accepted, [read the round ledger](/contracts/tutorials/read-a-contract).

### WebSocket subscriptions

Use the Ethereum subscription socket when enabled. Send `eth_subscribe` with `["newHeads"]` or `["newPendingTransactions"]`. Route `eth_subscription` notifications by `params.subscription`. Send `eth_unsubscribe` with that ID on the same connection. A reconnect requires a new subscription. The node also recognizes log and sync subscription names, but the current event loop only sends head and pending transaction events.

### Network and operations

Read `net_peerCount`, `eth_syncing` and `citrate_getMempoolStats` with `[]` to check peer count, sync progress and pending transaction activity. Per-transaction mempool snapshots and block production controls require operator authorization.

## Failure modes

| Error | Next step |
|---|---|
| `-32600` | Check the JSON-RPC version and request envelope. |
| `-32601` | Check the method name and the endpoint's enabled services. |
| `-32602` | Check parameter order, types and batch size. |
| `-32005` on a log query | Split the block range into smaller windows. |

## Source and verification

[JSON-RPC handlers](https://github.com/CitrateNetwork/citrate-chain/tree/8588781c/core/api/src) at `8588781c`.
