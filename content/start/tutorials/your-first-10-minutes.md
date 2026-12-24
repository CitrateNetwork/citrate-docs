---
title: Your first 10 minutes
codex_slug: /start/tutorials/your-first-10-minutes
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain core/api/src/node_rpc.rs and core/api/src/economics_rpc.rs
surfaces: [START-what-is-citrate, CHAIN-rpc-eth, CHAIN-rpc-citrate]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
---

Use a terminal with `curl` and `jq` to check the testnet, read the latest block, and turn a
short phrase into an embedding. These calls need no account or test SALT.

## Choose an endpoint

Run the following commands in the same terminal. To query your own running node instead,
set `RPC=http://127.0.0.1:8545`.

```bash
RPC=https://rpc.citrate.ai

citrate_rpc() {
  jq -nc --arg method "$1" --argjson params "${2:-[]}" \
    '{jsonrpc:"2.0", id:1, method:$method, params:$params}' |
    curl -fsS --max-time 20 "$RPC" -H 'Content-Type: application/json' --data-binary @- |
    jq -e 'if .error then error(.error.message) else .result end'
}
```

## Identify the network

```bash
citrate_rpc eth_chainId
citrate_rpc eth_getBlockByNumber '["0x0",false]' | jq -r '.hash'
```

The first call returns `"0x9d0c"`, or **40204**. The second returns the hash of the genesis
block. Compare it with the [address book](/chain/addresses). A [reset](/start/testnet-reset)
can change the genesis block while keeping the chain ID.

## Read the selected tip

```bash
citrate_rpc citrate_getDagStats | jq '{tipsCount, selectedTip, maxBlueScore}'
```

`selectedTip.hash` identifies the block the node has applied. Its `height` and `blueScore`
change as the node receives blocks. Several tips can coexist. The highest score across
all stored tips is `maxBlueScore`. The [primer](/start/primer) explains how ordering works.

## Inspect SALT

```bash
citrate_rpc citrate_getToken | jq '{name, symbol, decimals, totalMinted}'
```

```json
{"name":"Citrate","symbol":"SALT","decimals":18,"totalMinted":null}
```

`null` means this call does not report a minted total. For the role of test SALT,
see [network economics](/chain/economics).

## Create an embedding

An embedding represents text as a list of numbers. The following call sends the word
`orchard` to your chosen endpoint and counts the values in the result.

```bash
citrate_rpc citrate_getTextEmbedding '["orchard"]' | jq 'length'
```

The public endpoint returns **1024** values. To compare two phrases, try the
[RPC sandbox](/sandboxes/rpc) or continue to the [JSON-RPC reference](/chain/rpc).
