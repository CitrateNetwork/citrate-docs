---
title: Run a node from Citrate Core
codex_slug: /core/run-a-node
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/surfaces/Node.tsx, src/surfaces/Cluster.tsx, src/net/FirewallCheck.tsx, src-tauri/src/node.rs, src-tauri/src/mining_gate.rs, src-tauri/src/net/firewall.rs, src/setup/cards/money/, src-tauri/src/lanes/l0/node_enroll.rs, src/onboarding/onboardingSteps.ts, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/SOAK_RUNBOOK.md
surfaces: [CORE-node]
audited_against_sha: 3ec260d9
status: Implemented and wired (pre-audit), Citrate Core 0.6.6. The producer path for members (bond, enrollment, producing) is wired to the network; this page does not claim a completed member enrollment on the live network
created: 2026-09-07T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Citrate team
nav_order: 4
---

Citrate Core runs a full Citrate Network node for you, supervised, inside the app. The **Node** place is
the console for it. This page is for anyone keeping a node healthy at home or in a business on Citrate
Core 0.6.6. For the same node run by hand outside the app, see [run a Citrate Node](/operators/run-a-node).

## What it is

A node keeps a live copy of the ledger, checks every block it receives, and serves your app's reads
locally. Since 0.6.0 the node follows a new network genesis on chain id 40204; earlier versions cannot
connect to it. The node binary ships with the app and is matched to it.

**Follower first, producer once enrolled.** Your node starts as a follower: it syncs and checks blocks.
Since 0.6.4 a member can enroll the node as a block producer, and since 0.6.6 Core prepares the node's
producer key itself. The app turns on block production only when your node is enrolled, you hold a node bond
or a membership grant on chain, and a safety gate passes (a recent tip, caught up, on the same branch, at
least 2 peers, and at least 2 other live producers). Until then the **Status** tab says why the node is not
producing.

### Becoming a producer

1. **Get your member token.** Follow the membership badge; see [membership](/core/membership). Producing
   needs a verified ID.
2. **The producer key.** Once your member token is live, Core creates the node's producer key in the node's
   data folder (`proposer.key`: a 32-byte ed25519 seed, readable only by you, never overwritten). Back it up
   with the node's other key files: it cannot be recovered from public data. The node makes and keeps its own
   ML-DSA-65 consensus key; Core never sees it.
3. **Node bond.** The **Node bond** card and the bond row on **Node › Status** show your bond as the network
   records it (`NodeGrantPool`), refreshed about every 45 seconds. The bond is sponsored during the soak.
4. **Enroll your node.** The **Enroll your node** card opens a member account review for each enrollment call (the
   node's registration, then binding its keys), sent from your member account and sponsored. Nothing is signed
   without your approval.
5. **Producing blocks.** The membership badge marks **Producing blocks** done only when the network shows
   blocks from your node's key among recent blocks.

## The Node place

The tabs:

| Tab | What it shows |
|---|---|
| Status | **This node** (running, height, sync), **Network** (peers, the network you are on), **Validator** (enrollment, whether block production is on, and why not), the node bond row, and the **Verify ID** card while your ID is not verified |
| Machines | your linked computers, and **Check the firewall** |
| Storage | **Files**, **Memory**, **Pins**, and **Backup** |
| the account and staking tab | your member account, staking, activity, and identity; see [your member account and staking](/core/wallet) |
| Services, Advanced, and other advanced tabs | shown only with **High-control mode** on (in **Settings › App** or the account menu); **Advanced** holds the node configuration |

![Node › Status: height, peers, sync, the node bond, and enrollment.](/core/app-node.png)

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

**Setup cards for producing.** On the current network the checklist shows **Node bond** and **Enroll your
node**. On a network without the current contracts they read **Membership bond grant** and **Activate your
validator** and say plainly that they are not available there.

## Design rationale

The node binary is matched to the app because a mismatched node can sync cleanly while computing a
different view of the ledger, which quietly forks you off the network. Block production waits behind a
gate because a node that produces while behind or alone wastes work and can stall itself on a side
branch. Core creates the producer key only once the member token is live, so a node that is still catching up
never votes or produces under an enrolled key.

## Failure modes

- **Zero peers.** Outbound access on port 30303 is blocked. Use **Check the firewall**.
- **A copied node binary.** Do not replace the node binary by hand. Reinstalling the current release
  restores the matched one.
- **Memory while catching up.** Syncing is memory-heavy until the node reaches the current height.
- **Turning on production by hand.** Do not start the node with production forced on. Without enrollment it
  does no useful work and can leave your node stuck on its own branch.
- **The producer key could not be created.** The node has not started on this device yet, or its data folder
  is not writable. The Status tab says "Not producing yet: Core could not create this node's producer key just
  now. It tries again shortly; start the node if it is stopped."
- **A lost producer key.** Back up `proposer.key` with the node's other key files. Without it the node cannot
  produce under its enrolled key.

## Source and verification

Tabs: citrate-core `src/shell/places.ts`. Production gate: `src-tauri/src/mining_gate.rs` and
`src-tauri/src/node.rs`; arming needs a bond or grant (`src/shell/store.ts`). Enrollment and the producer key:
`src-tauri/src/lanes/l0/node_enroll.rs`; the producing step: `src/onboarding/onboardingSteps.ts`. Checked
against `3ec260d9` (0.6.6). Firewall check:
`src/net/FirewallCheck.tsx` (#1795). Ports: `src-tauri/src/net/firewall.rs` and
`docs/NETWORK_PORTS_AND_FIREWALL.md`. Paths: `docs/SOAK_RUNBOOK.md` and `src-tauri/src/lanes/l0/svc_run.rs`;
the Windows path is the one the download page states. Status: **Implemented**, pre-audit.
