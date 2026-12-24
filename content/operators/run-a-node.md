---
title: Run a Citrate Node
codex_slug: /operators/run-a-node
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/node/{Cargo.toml,src/main.rs,config/tok1b.toml}, citrate-chain/core/api/src/node_rpc.rs
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Run a standalone node that follows Citrate testnet, answers local queries and keeps block production off. To run the desktop app or enroll as a producer, use [Citrate Core](/core/run-a-node).

## Build the node

Start with a [citrate-chain checkout](https://github.com/CitrateNetwork/citrate-chain) for the active [network configuration](/chain/genesis). Use the repository's pinned Rust toolchain and default features. Run these commands in the repository root.

```bash
cargo build --locked --release -p citrate-node --bin citrate
./target/release/citrate --help
```

The Cargo package is `citrate-node`. The executable is `citrate`. The separate [citrate-cli](/chain/cli) tool sends requests to a running node.

## Choose a profile and storage directory

The [testnet template](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/node/config/tok1b.toml) includes the genesis hash, bootstrap peers and checkpoint settings. It binds HTTP and WebSocket to loopback and leaves production disabled.

Use a dedicated data directory for this node. Keep it separate from Core, from other networks and from any other running process. These commands use Bash.

```bash
NODE_CONFIG="$PWD/node/config/tok1b.toml"
NODE_DATA="$HOME/.citrate/standalone-tok1b/data"
./target/release/citrate --config "$NODE_CONFIG" consensus --json
```

Save the build fingerprint for comparison when you upgrade. Explicit `--config` selects the file for this run. Without it, the node checks `CITRATE_CONFIG` and then `~/.citrate/node.toml`. The `--network` selector only applies on first run when no configuration file is present.

## Start the node

Check that TCP ports `30303`, `8545` and `8546` are available. If Core already runs a node on this machine, stop it from Core or use a separate configuration with distinct ports. The following command runs in the foreground.

```bash
./target/release/citrate --config "$NODE_CONFIG" --data-dir "$NODE_DATA"
```

| Interface | Template address | Purpose |
|---|---|---|
| Peer transport | `0.0.0.0:30303` | Connect to [other nodes](/chain/network) |
| HTTP | `127.0.0.1:8545` | Local JSON-RPC |
| WebSocket | `127.0.0.1:8546` | Local subscriptions |

Keep RPC, WebSocket and metrics on loopback. If you need custom settings, copy the template to a separate file and select that file with `--config`. Preserve the chain, genesis and checkpoint values.

## Check sync

In a second terminal, use Bash, `curl` and `jq` to query your own node.

```bash
RPC=http://127.0.0.1:8545
rpc() {
  curl -fsS "$RPC" -H 'content-type: application/json' \
    -d "$(jq -cn --arg method "$1" --argjson params "${2:-[]}" \
      '{jsonrpc:"2.0", id:1, method:$method, params:$params}')"
}
rpc citrate_nodeIdentity |
  jq 'if .error then error(.error.message) else
    .result | {chainId, genesisHash, version, syncState} end'
rpc net_peerCount | jq -er '.result'
```

Check the chain ID (`0x9d0c`) and compare the genesis hash with the [address book](/chain/addresses). The peer count is hexadecimal. As the node catches up, `syncState.appliedHeight` should advance toward `syncState.highestSeen`. The latter can be `null` before a network height is available.

A `synced` node has caught up to its current view of the network. Confirm it has connected peers and repeat the check to see whether new blocks arrive. For a closer look, [read the DAG](/chain/tutorials/read-the-dag) using the local RPC URL.

## Monitoring and shutdown

Set `CITRATE_METRICS=1` before starting the node to enable metrics at `127.0.0.1:9100`. To watch resident memory, compare samples from the same process alongside sync progress and disk usage. The following command shows the process ID, resident memory in KiB, elapsed time and executable.

```bash
ps -A -o pid=,rss=,etime=,comm= | awk '$4 ~ /(^|\/)citrate$/'
```

Press Ctrl+C in the foreground terminal and wait for the process to exit before reopening its data directory. Back up the node's key files before moving storage.

## Failure modes

- **Address already in use.** Check for an existing node and other programs listening on the configured ports.
- **No peers.** Check outbound connectivity and confirm that the selected template matches the active network.
- **Genesis mismatch.** Stop the node and check the configuration and data path. Use a fresh directory for a different genesis. Preserve the original directory.
- **Sync reports `wedged`.** Record `syncState.reason`, the build fingerprint, recent logs and applied height before restarting.

## Source and verification

[Node arguments and startup](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/node/src/main.rs), [network template](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/node/config/tok1b.toml) and [node identity](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/api/src/node_rpc.rs) at `bcffc385`.
