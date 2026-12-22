---
title: Citrate Core
codex_slug: /core/overview
tier: public
org_scope: ~
source_kind: authored
source: citrate-core/README.md, src/App.tsx, src/shell/places.ts, src/shell/PlaceView.tsx, src-tauri/tauri.conf.json
surfaces: [CORE-shell, CORE-dashboard]
audited_against_sha: 3ec260d9
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
status: Implemented (pre-audit), Citrate Core 0.6.6
created: 2026-09-07T00:00:00Z
author: Citrate team
nav_order: 1
---

Citrate Core is the desktop home for the whole federation. It is one window that holds a Citrate Keyring
account, runs a full Citrate Network node, and opens onto every service in the network: the account, a local reader for the BlockDAG, on-device AI inference, file storage, a memory
graph, groups and messaging, a compute cluster, model training, and an agent workbench. Keys are sealed in the
operating system keyring and never leave the machine.

It is for people who want to hold their account and run a node on their own hardware, at home or in a
business, without stitching a browser, a key-holding extension, and a server together by hand. It runs on macOS (Apple Silicon),
Linux, and Windows. Chain id is 40204 (testnet beta). The current release is 0.6.6, and it is also the
oldest version that can follow the network; see [what changed](/core/releases).

![The Citrate Core window: the four places and the agent chat.](/core/app-00-shell.png)

## What is inside the window

Since 0.6.0 the window is organised into four places, each with its own tabs, plus **Settings** behind
the gear (`src/shell/places.ts`):

- **Agent**: **Chat**, **Work**, **Setup** (your setup checklist), and **Agents** (which agent answers a
  new chat). See [the Agent place](/core/agents).
- **Groups**: group **Chat** (with **Alerts**), **Members**, **Train together** for training rounds, and
  **ALF** for ALF members. See [groups and training](/core/groups).
- **Node**: **Status**, **Machines**, **Storage**, and the account and staking tab. See [run a node](/core/run-a-node)
  and [your member account and staking](/core/wallet).
- **Marketplace**: **Models** and **Apps**. See [models and apps](/core/models).
- **Settings**: the gear page, plus **Agent**, **Connections**, and **Work** tabs. See
  [settings](/core/settings).

**High-control mode**, in **Settings › App** or the account menu, shows advanced tabs: **Agent › Journal**
and **Learn**, the **Train together** sub-tabs, and **Node › Services**, **Advanced**, and other advanced node tabs. It is
off by default.

Membership setup is a small badge in the bottom-right corner of every page until its steps are done; see
[membership](/core/membership).

The [tour](/core/tour) walks every tab and lists what is switched off in 0.6.6. If you are
installing for the first time, start with [install](/core/install), then
[getting started](/core/getting-started).

## How it is built

Citrate Core is a Tauri application: a Rust backend (`src-tauri/`) and a React interface (`src/`), packaged
as one signed desktop app. The backend supervises the node process and other local services (the inference
runtime, an IPFS node, the memory service), talks to chain id 40204, and holds the account. Every signature,
whether it comes from you, from the on-device agent, or from a background service, goes through one
HIC (Human In Control) approval path called the SignatureCeremony (`src-tauri/src/ceremony.rs`). Nothing else can
sign, and no key or recovery phrase ever crosses the interface boundary. Key handling and safe operation are
covered in [keys and safety](/core/safety).

## What it connects to

Citrate Core is a client for the live federation, not a private copy of it. It reads and writes against the
same services documented across this handbook:

| Surface in Core | What it talks to |
|---|---|
| `Node` | the Citrate Network node it runs locally, joined to chain 40204 |
| the account and staking tab on `Node` | your account and your member account, through the [Citrate Keyring](/aa/identity) |
| `Marketplace › Models`, `Agent` | on-device inference and the [inference gateway](/sdks/inference-gateway) |
| `Node › Storage` | network file storage and the [memory graph](/apps/memories) |
| `Groups › Chat` | the server-blind [messaging relay](/apps/comms) |
| `Groups › Train together` | federated [model training](/research/learning) rounds (viewing only on the current network) |

## Where to go next

1. [Install](/core/install) for your platform, then [getting started](/core/getting-started) for the
   first run.
2. [Membership](/core/membership) walks the setup badge and your member token.
3. [A tour of Citrate Core](/core/tour) is the screen-by-screen reference.
4. [Run a node](/core/run-a-node) covers the `Node` surface and safe operation at home or in a business.
5. [Keys and safety](/core/safety) covers the keyring, signing, backups, and updates.
6. [The Agent place](/core/agents), [permissions and autonomy](/core/permissions), and
   [approvals](/core/approvals) cover your agent.
7. [For agents](/core/for-agents) covers operating the node and account from an agent.
