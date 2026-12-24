---
title: Peer-to-peer networking
codex_slug: /chain/network
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/core/network/
surfaces: [CHAIN-net-p2p]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

A new node connects to bootstrap peers, discovers other nodes and downloads blocks. Once it catches up, peers continue sharing new blocks and transactions by gossip.

## How a node connects

1. **Bootstrap.** The node reads peer addresses from the selected [network configuration](/chain/genesis). The testnet template listens for peer connections on TCP port `30303`.
2. **Handshake.** Noise authenticates the peer's transport key and encrypts the connection. The key identifies a peer on the network. Citrate membership uses a separate [enrollment process](/core/membership).
3. **Discovery.** The node learns about other peers and maintains a set of active connections. Network boundaries and router settings affect whether a peer accepts inbound connections.
4. **Sync.** The node downloads and validates blocks, then applies them in the order determined by [consensus](/chain/consensus). Stored headers can be ahead of the applied tip.
5. **Gossip.** Peers forward blocks and transactions. Caches limit repeated delivery of the same message.

## Check your connection

Point the [CLI](/chain/cli) at the node you want to inspect. The public endpoint reports its own peers and sync progress.

```bash
export CITRATE_RPC=http://127.0.0.1:8545
citrate-cli network peers
citrate-cli network sync
citrate-cli network dag-stats
```

Read the peer count together with the [applied height](/chain/tutorials/call-citrate-rpc). Several DAG tips are normal. A node with no peers can still answer queries using its local data.

| What you see | What to check |
|---|---|
| RPC connection refused | Confirm the process is running and check its HTTP address. |
| RPC works, peer count stays at zero | Check the bootstrap configuration and outbound network access. |
| Connected peers, applied height behind | Check whether the applied height advances across several samples. |
| Applied height stops while the network advances | Inspect `citrate_nodeIdentity` and its `syncState.reason`, then check the node logs. |

Use the [standalone node guide](/operators/run-a-node) for port settings, monitoring and shutdown.

## Source and verification

[Peer transport, discovery, sync and gossip](https://github.com/CitrateNetwork/citrate-chain/tree/bcffc385/core/network/src) and [testnet configuration](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/node/config/tok1b.toml) at `bcffc385`.
