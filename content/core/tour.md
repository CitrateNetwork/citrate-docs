---
title: A tour of Citrate Core
codex_slug: /core/tour
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/PlaceView.tsx, src/shell/routes/l1.tsx, src/shell/routes/l6.tsx, src/surfaces/, src/onboarding/SetupBadge.tsx, src/notify/InboxBell.tsx, src/shell/FullAutonomyBanner.tsx, release/flags.json
surfaces: [CORE-shell, CORE-dashboard, CORE-agent, CORE-groups, CORE-train, CORE-node, CORE-cluster, CORE-storage, CORE-files, CORE-wallet, CORE-models, CORE-commissary, CORE-journal, CORE-connections, CORE-settings, CORE-alf]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6
created: 2026-09-07T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Citrate team
nav_order: 3
---

This is the screen-by-screen tour of Citrate Core 0.6.6. It is for members finding their way around the
window, and for anyone checking which screens exist and which are switched off.

## What it is

Since 0.6.0 the window is organised into four places, **Agent**, **Groups**, **Node**, and **Marketplace**,
each with its own tabs, plus **Settings** behind the gear (`src/shell/places.ts`). A few tabs show only in
**High-control mode**, which is off by default; turn it on in the account menu or in **Settings › App**. The
tables below mark those tabs.

Some things sit on every screen:

- **The membership badge**, bottom right, while membership setup has steps left. See
  [membership](/core/membership).
- **The inbox bell**, where an approval card that is waiting for you also appears. See
  [approvals](/core/approvals).
- **The account menu**: sync status, the setup pill, and the High-control switch.
- **The full autonomy banner**, while full autonomy is on, with the time left and a Stop button. See
  [permissions and autonomy](/core/permissions).
- **The update banner**, and the required-update screen when a required update is waiting. See
  [updates](/core/updates).

## Agent

| Tab | What it is | Shown |
|---|---|---|
| **Chat** | the home screen: a strip of node vitals, the agent chat with its sessions, and a right rail with the setup card, widgets, and background tasks | always |
| **Work** | the work your agent has been given and where each item stands | always |
| **Setup** | the setup checklist, see [getting started](/core/getting-started) | always |
| **Agents** | which agent answers a new chat: Hermes, Codex, or goose; see [the Agent place](/core/agents) | always |
| **Journal** | a plain-language record of what your agent and node have done | High-control |
| **Learn** | what Hermes has learned, see [skills](/core/skills) | High-control |

![Agent › Chat, the home screen: node vitals, the agent chat, and the right rail.](/core/app-dashboard.png)

The chat has a **⋯** menu for its tools. **Simple** view, the default, shows the conversation; **Advanced**
view adds each reply's model, steps, and sources. Approval cards, failed steps, Stop, and Undo always show.

![Agent › Agents: choose which agent answers a new chat.](/core/app-agent.png)

![Agent › Journal: what your agent and node have done, in plain language.](/core/app-journal.png)

## Groups

| Tab | What it is | Shown |
|---|---|---|
| **Chat** | group chats (**Groups**) and node and cluster alerts (**Alerts**) over the server-blind [messaging relay](/apps/comms) | always |
| **Members** | a group's roster, roles, and invites | always |
| **Train together** | training rounds you match; joining is not available on the current network, see [groups and training](/core/groups#train-together) | always |
| Train together sub-tabs | the live round, opening a round, datasets, adapters, and round settlement | High-control |
| **ALF** | the ALF learning and mentorship programs | ALF members only |

![Groups › Chat: group conversations, pins, and attachments.](/core/app-groups.png)

![Groups › Chat › Alerts: round drafts, Hermes answers, and invite requests.](/core/app-comms.png)

![Groups › Train together: the rounds that match this node.](/core/app-train.png)

![Groups › ALF: the learning and mentorship programs.](/core/app-alf.png)

## Node

| Tab | What it is | Shown |
|---|---|---|
| **Status** | the node's height, peers, and sync state, the **Verify ID** card, your node bond, and enrollment; see [run a node](/core/run-a-node) | always |
| **Machines** | your linked computers and the read-only firewall check; see [connect your machines](/core/fleet-wizard) | always |
| **Storage** | **Files**, **Memory**, **Pins**, and **Backup** | always |
| the account and staking tab | **Overview**, **Staking**, **Activity**, and **Identity**; see [your member account and staking](/core/wallet) | always |
| **Services**, **Advanced**, and other advanced tabs | the node's local services and node configuration | High-control |

![Node › Status: height, peers, sync, the node bond, and enrollment.](/core/app-node.png)

![Node › Machines: your linked computers.](/core/app-cluster.png)

![Node › Storage › Files: your files on the network storage layer.](/core/app-files.png)

![Node › Storage › Memory: the local memory graph you and your agents read and write.](/core/app-storage.png)

![Node, the account and staking tab: your member account, staking, activity, and identity.](/core/app-wallet.png)

## Marketplace

| Tab | What it is | Shown |
|---|---|---|
| **Models** | the models on this computer, downloads, and download approvals; see [models and apps](/core/models) | always |
| **Apps** | the Store: a signed catalog of first-party listings, empty until the catalog signing key is issued | always |

![Marketplace › Models: local models, capabilities, and download approvals.](/core/app-models.png)

![Marketplace › Apps: the signed store catalog, empty until its signing key is issued.](/core/app-commissary.png)

## Settings

The gear opens **Settings**, with three tabs of its own, **Agent**, **Connections**, and **Work**, and the
gear page's sections: account and roles, connections, API endpoints and keys, keys and security,
memberships and billing, privacy and recovery, and the app. The full map is on [settings](/core/settings).

![Settings: the gear page and its sections.](/core/app-settings.png)

![Settings › Connections: the services your agents may use, one list.](/core/app-connections.png)

## Switched off in 0.6.6

These exist in the code and are off by default (`release/flags.json`) or not reachable from a tab:

- The **Marketplace › Apps** catalog: nothing is listed until a catalog signed with the catalog key can be
  verified, and that key has not been issued.
- Installing MCP servers from the Marketplace (`MARKETPLACE_INSTALL`); add one in **Settings › Agent ›
  2 · Details › MCP servers**.
- Remote MCP sign-in for connections (`MCP_REMOTE_AUTH`).
- The signed mesh transport between your machines (`TRANSPORT_SIGNED_OFF`), unless you turn it on.
- Local vision models (`MODELS_LOCAL_VISION`).
- Hermes over ACP (`HERMES_ACP_PARITY`); Hermes runs through its own sidecar.
- Joining a training round on the current network (`PQ_FL_SEND_IN_BUILD` in `src/fl/joinAvailability.ts`).
- The Community screen and the MCP and connected-apps routes under Marketplace have no tab.

## Source and verification

Places and tabs: citrate-core `src/shell/places.ts` and `src/shell/PlaceView.tsx`; the Agents and
Marketplace routes: `src/shell/routes/l1.tsx` and `l6.tsx`; flags: `release/flags.json`. Checked against
`3ec260d9` (0.6.6). The images on this page are refreshed by the screenshots lane; an image that still shows
the pre-0.6.0 sidebar is older than the text. Status: **Implemented**, pre-audit.
