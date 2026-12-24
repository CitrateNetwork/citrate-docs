---
title: Chain parameters and genesis
codex_slug: /chain/genesis
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/node/config/, citrate-chain/node/src/genesis.rs, citrate-chain/core/consensus/src/tok1b_cut.rs
surfaces: [CHAIN-genesis]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
---

Before you use a contract address, check two things about your node. The chain ID tells you
which configuration family it uses. The hash of the first block, called the genesis block,
identifies the particular network. Several Citrate testnets have shared chain ID 40204.

## Check your connection

You need `curl` and `jq`. Start with the public RPC endpoint or set `RPC` to your local node.

```bash
RPC=https://rpc.citrate.ai
curl -fsS "$RPC" -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' | jq -er '.result'
curl -fsS "$RPC" -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"eth_getBlockByNumber","params":["0x0",false]}' | jq -er '.result.hash'
```

1. For the public testnet, the first result should be `0x9d0c`, which is 40204 in hexadecimal.
2. Compare the second result with block 0 in the [current address book](/chain/addresses).
   If there is no answer or the hash differs, stop before using an address. Check the endpoint,
   the node's network profile, and the [reset notice](/start/testnet-reset).
3. For the current network, check that the contract has code at the address you plan to use.
   The address book includes a read-only command to repeat that check.

## Network configurations

The files below live in `citrate-chain/node/config/`. The time column gives the configured
`block_time` in seconds. For measured cadence and confirmation behavior, see
[consensus status](/chain/consensus#current-status).

| Configuration | Chain ID | Time | Purpose |
|---|---|---|---|
| `tok1b.toml` | 40204 | 1 s | Current testnet template with the tok1b genesis hash |
| `testnet.toml` | 40204 | 1 s | Legacy helper with an empty genesis hash |
| `team-testnet.toml` | 40204 | 2 s | Team test network |
| `devnet.toml` | 1337 | 2 s | Local development |
| `mainnet.toml` | 40204 | 5 s | Pre-launch template with no bootstrap nodes |

For a desktop node, follow [run a node in Core](/core/run-a-node). If you operate a node directly,
start from the configuration for your specific network. Review the data directory, listening
addresses, and peer settings before starting it. Keep each network's data in its own directory.

## What genesis fixes

Nodes using the same genesis inputs must agree on the state and hash of block 0. A
[testnet reset](/start/testnet-reset) changes those inputs and starts a new history. The tok1b
profile uses its own ceremony timestamp. The default January 1 timestamp in the generic
genesis builder belongs to a different configuration.

| tok1b block 0 | Value | Source |
|---|---|---|
| Timestamp | 2026-12-11T16:42:17Z | `core/consensus/src/tok1b_cut.rs` |
| Initial base fee per gas | 1 Gwei | `core/economics/src/genesis.rs` |
| Gas limit | 30,000,000 | `core/economics/src/genesis.rs` |

[Launch terms](/chain/economics) remain open. Testnet configuration values may change.

## Source and verification

Checked against `citrate-chain` at `bcffc385`. The profile selection lives in `node/src/genesis.rs`.
The shared builder is `create_canonical_genesis_block` in `core/economics/src/genesis.rs`.
The [address book](/chain/addresses) records the pinned network hash and contract checks.
Status: **Implemented** for testnet. Mainnet is **Specified** on the [roadmap](/start/roadmap).
