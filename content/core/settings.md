---
title: Settings in Citrate Core
codex_slug: /core/settings
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/PlaceView.tsx, src/surfaces/Settings.tsx, src/surfaces/hermes/HermesControls.tsx, src/surfaces/hermes/ControlsPanel.tsx, src/surfaces/hermes/ControlsRecords.tsx, src/agent/modes/, src/surfaces/Connections.tsx, src/surfaces/AgentReadSwitches.tsx, src/nodeMcp/NodeMcpPanel.tsx, src/privacy/PrivacySection.tsx, src/shell/highControlToggle.tsx, src/fl/WorkSettings.tsx
surfaces: [CORE-settings, CORE-connections]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.95
---

Open the gear to reach **Settings**, **Agent**, **Connections** and **Work**. The sidebar's **Connections** shortcut opens the same list of accounts and services.

## Account and app

On the **Settings** tab, choose the section for your task.

| Section | What you can do |
|---|---|
| **Account & RBAC** | Check the signed-in account, open **Manage account** or sign out. |
| **Connections** | Turn **Let agents read** on or off for each service. |
| **API endpoints & keys** | Choose the RPC endpoint or manage [node MCP access](/core/node-mcp). |
| **Keys & security** | Review the vault, keystore, session policy and signatures. |
| **Memberships & billing** | Check your plan, renewal and receipts. |
| **Privacy & recovery** | Review recovery options and local data controls. Check [your backups](/core/safety) before deleting local data. |
| **App** | Manage notifications, updates, telemetry, diagnostics and **High-control mode**. |

Before you sign out, keep a copy of anything you need from [My home](/core/tour#my-home). Core tries to clear your local draft at sign-out.

## Agent settings

- **1 · Switches** controls local model use, web search, terminal access, background tasks, session learning and voice. Choose [how your agent asks](/core/permissions) and review **Done without asking**.
- **2 · Details** holds models, provider keys, spending limits, MCP servers, web search, **Terminal & folders**, budgets and [Personas & voice](/core/personas).
- **3 · Records** shows approval decisions, spending and recent background runs.

## Connections and work

Under **Connections**, check linked identities, services, providers, MCP servers and webhooks. To give an agent access, check both the [connection status](/core/agents#connections) and **Let agents read**.

Under **Work**, set hours, power requirements, allowed data and [training consent](/core/groups#train-together) for this computer.

## Advanced controls

Turn on **High-control mode** under **App** or in the account menu to see **Node › Advanced**, **Agent › Learn** and other [advanced tabs](/core/tour#settings). This changes which controls you see. Agent permissions stay as you set them.
