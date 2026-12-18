---
title: Run a node from Citrate Core
codex_slug: /core/run-a-node
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/surfaces/Node.tsx, src/surfaces/Cluster.tsx, src/net/FirewallCheck.tsx, src-tauri/src/node.rs, src-tauri/src/mining_gate.rs, src-tauri/src/net/firewall.rs, src/setup/cards/money/, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/SOAK_RUNBOOK.md
surfaces: [CORE-node]
audited_against_sha: ede3ca63
status: Implemented (pre-audit), Citrate Core 0.6.2. Member nodes follow the current network; a producer path for members is not in this release
created: 2026-09-07T00:00:00Z
updated: 2026-12-18T00:00:00Z
branch: docs/062-onboarding-membership-node
author: Citrate team
nav_order: 4
---

Citrate Core runs a full Citrate Network node for you, supervised, inside the app. The **Node** place is
the console for it. This page is for anyone keeping a node healthy at home or in a business on Citrate
Core 0.6.2. For the same node run by hand outside the app, see [run a Citrate Node](/operators/run-a-node).

## What it is

A node keeps a live copy of the ledger, checks every block it receives, and serves your app's reads
locally. Since 0.6.0 the node follows a new network genesis on chain id 40204; earlier versions cannot
connect to it. The node binary ships with the app and is matched to it.

**Follower, not producer, in 0.6.2.** Your node starts as a follower: it syncs and checks blocks. The app
turns on block production only when a safety gate passes (a recent tip, caught up, on the same branch, at
least 2 peers, and at least 2 other live producers) and you hold a membership bond or grant. The current
network offers neither, so in the app a member node follows and does not produce blocks. The **Status**
tab shows the reason. A producer path for members is planned for a later release.

## The Node place

The tabs:

| Tab | What it shows |
|---|---|
| Status | **This node** (running, height, sync), **Network** (peers, the network you are on), and **Validator** (whether block production is on, and why not) |
| Machines | your linked computers, and **Check the firewall** |
| Storage | **Files**, **Memory**, **Pins**, and **Backup** |
| `Wallet` | your account, your member account, Send and Receive, and the membership card (see [membership and mint](/core/membership)) |
| Services, Advanced, and other advanced tabs | shown only with **High-control mode** on (in **Settings › App** or the account menu) |

> **Screenshot pending.** Slot for **Node › Status** on 0.6.2 (`/core/node-status-062.png`). The SHOTS
> lane lists finished images in its report.

## How to use it

1. Leave the app open. Closing the window keeps Citrate Core running in the menu bar or tray (you can
   turn this off in Settings), so the node stays online.
2. Watch **Node › Status** after an update or a restart. Within a minute or two the height should advance
   and the peer count should rise above zero. A first sync takes several hours.
3. If the peer count stays at zero, open **Node › Machines** and choose **Check the firewall**. The check
   reads your firewall settings and says what blocks the node. It is read only: "Citrate Core never
   changes your firewall." Choose **Check again** after you change anything.

## Reference

**Ports.**

| Port | Use | Reachable from |
|---|---|---|
| 30303/tcp | the network (peers) | other machines |
| 4001/tcp and udp | IPFS file sharing | other machines |
| 4210/tcp | pairing your own machines | other machines |
| 4211 to 5234/tcp | the private mesh between your machines | other machines |
| 8545 | the node's RPC | this computer only (loopback) |
| 47204 | the node MCP server, when you turn it on | this computer only (loopback) |

The RPC is bound to loopback on purpose. It is an interface for the app, not something to expose to the
internet. If you need it from another machine, put it behind your own reverse proxy, deliberately.

**Where things live.**

| | App data | Logs |
|---|---|---|
| macOS | `~/Library/Application Support/ai.citrate.core` | `~/Library/Logs/ai.citrate.core` |
| Linux | `~/.local/share/ai.citrate.core` | `<app data>/logs` |
| Windows | `%APPDATA%\ai.citrate.core` | `<app data>\logs` |

The node's own data is in `<app data>/node`. Each service writes its log to `<log folder>/sidecars/`.

**Quieter logs.** Since 0.6.1 the bundled node no longer writes a warning for every block about a missing
payee on the current network. If support asks you to see those warnings again, set
`RUST_LOG=info,citrate_execution::executor::mergeset=warn` before starting the app.

**Setup cards for producing.** The **Membership bond grant** and **Activate your validator** cards stay on
the setup checklist and say plainly that the current network does not offer them.

## Design rationale

The node binary is matched to the app because a mismatched node can sync cleanly while computing a
different view of the ledger, which quietly forks you off the network. Block production waits behind a
gate because a node that produces while behind or alone wastes work and can stall itself on a side
branch. Keeping members as followers until the producer path is ready is the safer default.

## Failure modes

- **Zero peers.** Outbound access on port 30303 is blocked. Use **Check the firewall**.
- **A copied node binary.** Do not replace the node binary by hand. Reinstalling the current release
  restores the matched one.
- **Memory while catching up.** Syncing is memory-heavy until the node reaches the current height.
- **Turning on production by hand.** Do not start the node with production forced on. On the current
  network it does no useful work and can leave your node stuck on its own branch.

## Source and verification

Tabs: citrate-core `src/shell/places.ts`. Production gate: `src-tauri/src/mining_gate.rs` and
`src-tauri/src/node.rs`; arming needs a bond or grant (`src/shell/store.ts`). Firewall check:
`src/net/FirewallCheck.tsx` (#1795). Ports: `src-tauri/src/net/firewall.rs` and
`docs/NETWORK_PORTS_AND_FIREWALL.md`. Paths: `docs/SOAK_RUNBOOK.md` and `src-tauri/src/lanes/l0/svc_run.rs`;
the Windows path is the one the download page states. Status: **Implemented**, pre-audit.
