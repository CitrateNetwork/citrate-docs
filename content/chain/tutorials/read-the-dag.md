---
title: Read the DAG
codex_slug: /chain/tutorials/read-the-dag
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/core/api/src/{node_rpc.rs,eth_rpc.rs,explorer_rpc.rs}
surfaces: [CHAIN-consensus-ghostdag, CHAIN-rpc-citrate, CHAIN-rpc-eth]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

A Citrate node can see several tips at once. Read the tip it has applied, inspect its selected parent, and compare its blue score with the other tips the node sees.

## 1. Take a snapshot

Use Bash, `curl`, and `jq`. Set `RPC` to `http://127.0.0.1:8545` to inspect your own node instead of the public endpoint.

```bash
export RPC=https://rpc.citrate.ai
rpc() {
  curl -fsS "$RPC" -H 'content-type: application/json' \
    -d "$(jq -cn --arg method "$1" --argjson params "${2:-[]}" \
      '{jsonrpc:"2.0", id:1, method:$method, params:$params}')"
}

DAG=$(rpc citrate_getDagStats | jq -ce 'if .error then error(.error.message) else .result end')
jq '{height, totalBlocks, tipsCount, currentTips, selectedTip, maxBlueScore}' <<<"$DAG"
```

| Field | How to read it |
|---|---|
| `currentTips`, `tipsCount` | The node's known tips and their count. Multiple tips are normal. |
| `selectedTip` | The block the node has applied, with its hash, height, blue score, and blue work. |
| `maxBlueScore` | Highest blue score among the available tip headers. Different tips can share a score. |
| `height` | Latest stored height. It can be ahead of the applied tip during sync. |
| `totalBlocks` | Number of blocks held in this node's store. A pruned node counts only the blocks it retains. |

Use `selectedTip.hash` to identify the applied block. A tip's position in `currentTips` carries no ordering guarantee. A missing record or unavailable counter can produce `null`.

## 2. Inspect the selected block

Read the hash from the saved snapshot so a new block arriving between requests cannot change the block you inspect. If `selectedTip` is `null`, check [node sync](/chain/tutorials/call-citrate-rpc) and repeat step 1.

```bash
TIP=$(jq -er '.selectedTip.hash // empty' <<<"$DAG")
rpc eth_getBlockByHash "$(jq -cn --arg hash "$TIP" '[$hash,false]')" |
  jq 'if .error then error(.error.message) elif .result == null then null else .result | {hash, number, parentHash} end'
```

The second argument, `false`, requests transaction hashes. The block number is a hexadecimal quantity. The snapshot's `selectedTip.height` is a JSON number.

## 3. Follow the selected parent

```bash
rpc citrate_getGhostdagData "$(jq -cn --arg hash "$TIP" '[$hash]')" |
  jq 'if .error then error(.error.message) elif .result == null then null else
    .result | {header, recordAvailable, isSelectedChain, mergesetBlues, mergesetReds} end'
```

`header.selectedParent` gives the preceding block on the selected path. The blue score measures blue blocks in the block's past. Height measures depth along the selected path. Parallel blocks can increase the score without adding another step to that path.

When `recordAvailable` is true, the two merge lists show which blocks GhostDAG classified as blue or red for this merge. If the node has pruned the record, the header still supplies the selected parent, blue score, and blue work. An unknown block hash returns `null`.

See [GhostDAG consensus](/chain/consensus) for the ordering rules and [JSON-RPC](/chain/rpc) for related reads.

## Source and verification

[Node statistics](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/api/src/node_rpc.rs) and [per-block GhostDAG records](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/api/src/explorer_rpc.rs) at `bcffc385`. Implemented on testnet 40204.
