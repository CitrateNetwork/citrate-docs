---
title: Run a node from Citrate Core
codex_slug: /core/run-a-node
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/surfaces/Node.tsx, src/surfaces/node/tok1bProducer.ts, src/surfaces/Dashboard.tsx, src/surfaces/node/nodeWords.ts, src/surfaces/NodeServices.tsx, src/surfaces/Cluster.tsx, src/net/FirewallCheck.tsx, src-tauri/src/node.rs, src-tauri/src/mining_gate.rs, src-tauri/src/net/firewall.rs, src/setup/cards/money/, src-tauri/src/lanes/l0/node_enroll.rs, src/onboarding/onboardingSteps.ts, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/SOAK_RUNBOOK.md, docs/releases/v0.6.9.md
surfaces: [CORE-node]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-25T00:00:00Z
branch: codex/core-069-guides
author: Citrate team
nav_order: 4
---

Core runs a full Citrate node on your computer. It starts as a follower, which downloads and checks blocks. You can follow the testnet without a paid membership or ID check. To run the node separately from Core, see [Run a Citrate node](/operators/run-a-node).

## Check sync

Open **Dashboard** for a quick look at local height, sync progress, and direct peers. A dash means Core has no current reading. A peer count of zero means the node reported no connections.

Choose **Open node status** or go to **Node › Status**. When Core says **Syncing**, the number of blocks behind is the difference between the network's latest height and your local height. The network keeps adding blocks as you catch up.

![Core 0.6.8 on macOS shows an enrolled node 10,702 blocks behind while syncing.](/images/core/0.6.8/node-status.webp)

1. Under **This node**, check **Height** and **Direct peers**. Opening an existing chain can take several minutes after a restart. Leave Core running.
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
4. If **Continue enrollment** appears, select it. Review each request for node registration and key binding before you sign with your member account.
5. Return to **Node › Status** and look for **Enrolled** under **This node › Enrollment**.

## Check production

Open **Node › Status › This node**. Each row answers a different question.

| Row | What it tells you |
|---|---|
| **Enrollment** | **Enrolled** means this node’s key is linked to your membership. |
| **Production mode** | **Follower** downloads and checks blocks. **Enabled** means Core has asked the node to propose blocks. If the node is catching up, leave it running. |
| **Recent blocks** | **Block seen from this node** means a sampled block matched your enrolled key. Check the number of blocks examined and the last height in the sample. |

An enrolled node can be a follower. A block from an earlier session can still appear in **Recent blocks** during a pause. If production is enabled and the sample has no match, check again as the network adds blocks.

Sync and block production do not wait for finality. Core 0.6.9 supports checkpoint voting with enforcement off. A finalized height of zero refers to the first block, called the genesis block.

## When production pauses

Core checks that your node is enrolled, has a bond or membership grant, and agrees with the network's recent blocks. It also needs at least two peers and two other active producers.

After startup, Core gives the node time to catch up before evaluating production. If Core switches off production, the first retry comes after ten minutes. If you see **Follower · production paused**, read **Last production check** for the reason and retry timing. Leave the node running. Restarting repeatedly interrupts sync.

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
