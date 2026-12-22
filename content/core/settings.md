---
title: Settings in Citrate Core
codex_slug: /core/settings
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/PlaceView.tsx, src/surfaces/Settings.tsx, src/surfaces/hermes/HermesControls.tsx, src/surfaces/hermes/ControlsPanel.tsx, src/surfaces/hermes/ControlsRecords.tsx, src/agent/modes/, src/surfaces/Connections.tsx, src/surfaces/AgentReadSwitches.tsx, src/nodeMcp/NodeMcpPanel.tsx, src/privacy/PrivacySection.tsx, src/shell/highControlToggle.tsx, src/fl/WorkSettings.tsx
surfaces: [CORE-settings, CORE-connections]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6
created: 2026-12-22T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.95
---

Settings is the gear beside the four places. This page is a map of where each setting lives in Citrate Core
0.6.6, for members who know what they want to change but not where it moved. Since 0.6.0 the agent's
controls live under **Settings › Agent**, and the node configuration lives in **Node › Advanced**.

## What it is

Settings has four tabs:

| Tab | What it holds |
|---|---|
| **Settings** | account-level sections: your account, connections and agent reads, API endpoints, keys, membership, privacy, and the app |
| **Agent** | your agent's controls at three depths: **1 · Switches**, **2 · Details**, **3 · Records** |
| **Connections** | one list of everything your agents can reach |
| **Work** | your terms for training work; see [groups](/core/groups#train-together) |

![Settings: the gear page and its sections.](/core/app-settings.png)

## How to use it

**Settings › Settings** (the gear page), in order:

1. **Account & RBAC**: who you are signed in as, **Manage account**, and **Sign out**.
2. **Connections**: the services you signed in to, with a **Let agents read** switch for each connection.
3. **API endpoints & keys**: the RPC endpoint (your node or the public one), the memory socket, and the
   [node MCP server](/core/node-mcp), off by default, with its connect tokens.
4. **Keys & security**: the custody vault, the keystore, the session policy, and signatures.
5. **Memberships & billing**: your plan, renewal, and receipts.
6. **Privacy & recovery**: device key recovery, **Delete my local data**, what works offline, and default
   budget values.
7. **App**: **High-control mode**, notifications, the agent loop, updates, signed components, telemetry, and
   diagnostics.

**Settings › Agent.**

- **1 · Switches** has six switches: local model only or ask before using the gateway, web search, terminal
  access, daemons running, learn from my sessions, and voice. Below them are **How your agent asks**, **Full
  autonomy**, and **Done without asking**; see [permissions and autonomy](/core/permissions).
- **2 · Details**, in order: **Models**, **Providers & keys**, **Escalation & spend caps**, **MCP servers**
  (including **Connected tools (MCP)** for Hermes), **Web search & decisions**, **Terminal & folders**,
  **Budgets**, and **Personas & voice**.
- **3 · Records**: approval records (Hermes approvals and web sign-in decisions), the spend ledger, and the
  run history of daemons for the last 7 days.

**Settings › Connections** lists social identity links (X, LinkedIn, Discord), your accounts and services
(a row says **Connected** only when your agent can use it), your own MCP servers, the local model and cloud
providers, and webhooks. Gmail is listed as not available in this build. See
[the Agent place](/core/agents#connections).

> **Screenshot pending.** A new slot for **Settings › Agent › 1 · Switches** with How your agent asks
> (`/core/settings-agent-switches-066.png`). The SHOTS lane lists finished images in its report.

## Reference: where things moved

| Looking for | Now in |
|---|---|
| Hermes controls, Hermes › Controls | **Settings › Agent** |
| Models used for chat | **Settings › Agent › 2 · Details › Models**, or **Marketplace › Models** |
| Folder grants, terminal | **Settings › Agent › 2 · Details › Terminal & folders** |
| Personas and voice | **Settings › Agent › 2 · Details › Personas & voice** |
| MCP servers | **Settings › Agent › 2 · Details › MCP servers** |
| Node configuration | **Node › Advanced** (High-control mode) |
| High-control mode | **Settings › App**, or the account menu |
| Let agents read a connection | the **Connections** section of **Settings › Settings** |

Some messages in the app still name old places, such as "Hermes › Controls › Models" or "Hermes › Controls ›
MCP"; use the table above.

## Design rationale

Settings keeps account-level choices in one place and puts each agent control next to the others that decide
what your agent may do, so the switch, its details, and the record of what happened are three depths of the
same page. Lowering control applies at once; raising it asks you to confirm.

## Failure modes

- **A setting is not where an older guide says.** Use the table above.
- **An advanced tab is missing.** Turn on **High-control mode** in **Settings › App**.
- **A connection does not reach your agent.** Check **Let agents read** for it on the gear page, and the row
  state on **Settings › Connections**.

## Source and verification

Tabs and sections: citrate-core `src/shell/places.ts` (`ACCOUNT_SETTINGS`, `CONTROLS_DETAIL_SETTINGS`) and
`src/surfaces/Settings.tsx`. Agent depths: `src/surfaces/hermes/HermesControls.tsx`, `ControlsPanel.tsx`,
`ControlsRecords.tsx`. Connections: `src/surfaces/Connections.tsx` and `src/surfaces/AgentReadSwitches.tsx`.
Checked against `3ec260d9` (0.6.6). Status: **Implemented**, pre-audit.
