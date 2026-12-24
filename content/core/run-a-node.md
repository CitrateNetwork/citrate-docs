---
title: Run a node from Citrate Core
codex_slug: /core/run-a-node
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/surfaces/Node.tsx, src/surfaces/node/nodeWords.ts, src/surfaces/NodeServices.tsx, src/surfaces/Cluster.tsx, src/net/FirewallCheck.tsx, src-tauri/src/node.rs, src-tauri/src/mining_gate.rs, src-tauri/src/net/firewall.rs, src/setup/cards/money/, src-tauri/src/lanes/l0/node_enroll.rs, src/onboarding/onboardingSteps.ts, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/SOAK_RUNBOOK.md, docs/releases/v0.6.8.md
surfaces: [CORE-node]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-24T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
nav_order: 4
---

Core runs a full Citrate node on your computer. It starts as a follower, which downloads and checks blocks. You can follow the testnet without a paid membership or ID check. To run the node separately from Core, see [Run a Citrate node](/operators/run-a-node).

## Check sync

Open **Node › Status**. When Core says **Syncing**, the number of blocks behind is the difference between the network's latest height and your local height. The network keeps adding blocks as you catch up.

![An enrolled node on macOS is 10,702 blocks behind and waiting to produce while it syncs.](/images/core/0.6.8/node-status.webp)

1. Under **This node**, check **Height** and **Direct peers**. Give the node a few minutes to connect after a restart.
2. Compare **Height** with **Network › Network head**. Look for the local height to increase over time. The first sync can take several hours and use extra memory.
3. If the peer count stays at zero, open **Machines › Check the firewall**. Check outbound access to port `30303`, then choose **Check again**. Core reads your firewall settings without changing them.

Keep Core running while it syncs. You can close the window and leave Core in the menu bar or tray if background operation is enabled in [Settings](/core/settings).

## Check local services

Turn on [High-control mode](/core/settings#advanced-controls), then open **Node › Services**. Find the service you want to check. **Alive** means the process is running. **Readiness** tells you whether Core has checked if it can respond. **Not assessed** means there is no readiness result.

![Services shows separate readings for the node, memory, local chat and embedding services, with restart counts and log buttons.](/images/core/0.6.8/node-services.webp)

If a service keeps restarting, check its **Restarts** count and choose **Open its logs on Node › Advanced**. For sync progress and public peers, return to **Status**.

## Enroll as a producer

1. Open the **Membership** badge. Complete payment and ID verification, then wait for your [member token](/core/membership) to appear.
2. Core creates `proposer.key` in the node data folder. [Back it up](/core/safety) with the node's other key files. Public records cannot restore it.
3. Check **Node bond** under **Agent › Setup** or **Node › Status**. The bond row refreshes about every 45 seconds. During the soak, the network sponsors the bond and enrollment.
4. Choose **Enroll your node**. Review each request for node registration and key binding before you sign with your member account.
5. Return to **Node › Status › Validator** to check production. The **Producing blocks** step completes when recent network blocks include one from your node.

## When production pauses

Core checks that your node is enrolled, has a bond or membership grant, and agrees with the network's recent blocks. It also needs at least two peers and two other active producers.

After startup, Core gives the node time to catch up before evaluating production. If Core switches off production, the first retry comes after ten minutes. Leave the node running and check **Validator** for the reason. Restarting repeatedly interrupts sync.

When quitting on macOS or Linux, allow up to 30 seconds for the node to stop cleanly.

## Network ports

| Port | Purpose |
|---|---|
| `30303/tcp` | Network peers |
| `4001/tcp` and `4001/udp` | IPFS file sharing |
| `4210/tcp` | Pairing computers |
| `4211–5234/tcp` | Private connections between your computers |
| `8545` | Local node RPC |
| `47204` | Local [node MCP server](/core/node-mcp), when enabled |

Keep the RPC and MCP ports on loopback. Avoid forwarding these ports to the internet.

## Find data and logs

| Platform | App data | Logs |
|---|---|---|
| macOS | `~/Library/Application Support/ai.citrate.core` | `~/Library/Logs/ai.citrate.core` |
| Linux | `~/.local/share/ai.citrate.core` | `<app data>/logs` |
| Windows | `%APPDATA%\ai.citrate.core` | `<app data>\logs` |

Look in the `node` subfolder for node data and the `sidecars` subfolder of the log directory for individual service logs.
