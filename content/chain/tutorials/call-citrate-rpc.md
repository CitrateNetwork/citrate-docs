---
title: Call the Citrate RPC
codex_slug: /chain/tutorials/call-citrate-rpc
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/core/api/src/{eth_rpc.rs,server.rs,node_rpc.rs,economics_rpc.rs}
surfaces: [CHAIN-rpc-eth, CHAIN-rpc-citrate, CHAIN-rpc-econ]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Check which network a node serves, how far it has synced, and which block it has applied. These read-only requests need no account. Use Bash, `curl`, and `jq`, or open the [RPC sandbox](/sandboxes/rpc) for a browser example.

## 1. Send a request

```bash
export RPC=https://rpc.citrate.ai
rpc() {
  curl -fsS "$RPC" -H 'content-type: application/json' \
    -d "$(jq -cn --arg method "$1" --argjson params "${2:-[]}" \
      '{jsonrpc:"2.0", id:1, method:$method, params:$params}')"
}

rpc eth_chainId
```

A response echoes the request ID and carries either `result` or `error`.

```json
{"jsonrpc":"2.0","id":1,"result":"0x9d0c"}
```

`0x9d0c` is decimal `40204`, the Citrate testnet chain ID. Set `RPC=http://127.0.0.1:8545` to inspect a local node instead.

## 2. Check the network and sync state

```bash
rpc citrate_nodeIdentity |
  jq 'if .error then error(.error.message) else
    .result | {chainId, genesisHash, version, syncState} end'
```

Compare `genesisHash` with the [address book](/chain/addresses) before choosing a contract address. The same chain ID can identify testnets with different genesis blocks. A new node can return `null` until it stores genesis.

Read `syncState.state` alongside `appliedHeight` and `highestSeen`. A node that reports `catching_up` is still applying blocks or waiting for its first network height. If it reports `wedged`, inspect `syncState.reason` before relying on its view.

## 3. Compare stored and applied heights

```bash
rpc eth_blockNumber | jq -r '.result'
rpc chain_getHeight | jq '.result'
rpc citrate_getDagStats | jq '.result | {height, selectedTip, tipsCount}'
```

The first two calls report the latest stored height in hexadecimal and decimal respectively. Separate requests can straddle a new block. Compare `height` and `selectedTip.height` in the third response to see both heights in one call.

## 4. Read network economics

```bash
rpc citrate_getToken | jq '.result | {symbol, decimals, totalSupply, totalMinted}'
rpc citrate_getEconomicState | jq '.error // .result'
```

`totalSupply` is the configured supply in hexadecimal. `totalMinted` is `null` because the node does not track cumulative issuance. A node without an economics manager returns `-32601` for `citrate_getEconomicState`. A configured manager can report that no state is available yet. See [network economics](/chain/economics) for launch terms.

## Reading errors

| Code | What to check |
|---|---|
| `-32600` | Confirm the JSON-RPC version is `2.0` and the request includes a method. |
| `-32601` | Check spelling and whether this endpoint serves the method. |
| `-32602` | Check the argument count, order, and types against the [RPC reference](/chain/rpc). |

Next, [inspect an applied block](/chain/tutorials/read-the-dag) or [read a training contract](/contracts/tutorials/read-a-contract).

## Source and verification

[Node identity and DAG statistics](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/api/src/node_rpc.rs) and [economics methods](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/api/src/economics_rpc.rs) at `bcffc385`. Implemented on testnet 40204.
