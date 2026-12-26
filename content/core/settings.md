---
title: Settings in Citrate Core
codex_slug: /core/settings
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/PlaceView.tsx, src/shell/store.ts, src/surfaces/Settings.tsx, src/surfaces/hermes/HermesControls.tsx, src/surfaces/hermes/ControlsPanel.tsx, src/surfaces/hermes/ControlsRecords.tsx, src/agent/modes/, src/surfaces/Connections.tsx, src/surfaces/marketplace/WebhooksSection.tsx, src/surfaces/AgentReadSwitches.tsx, src/nodeMcp/NodeMcpPanel.tsx, src/privacy/PrivacySection.tsx, src/shell/highControlToggle.tsx, src/fl/WorkSettings.tsx
surfaces: [CORE-settings, CORE-connections]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-26T00:00:00Z
branch: codex/almanac-canonical-dec26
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

### Link a social account

1. Open **Connections › Social identity**. Choose **Link** beside X, LinkedIn or Discord and sign in to that account.
2. Check the handle. If it says **unverified**, choose **Verify** and review the signature request for that account.
3. Keep the handle **Private** or choose **Groups** to share it with people in your groups. Linking an account leaves your contacts on the original service.

![Social identity on Linux shows Link beside X, LinkedIn and Discord. GitHub appears below under Accounts and services.](/images/core/0.6.8/social-identity.webp)

*Core 0.6.8.*

To let people [find you by handle](/core/tour#pin-your-top-8), choose **Find-via-X** on a verified X or Discord account. Approving the request publishes the link between your handle and address in the directory. To remove it, select **In directory** and confirm.

### Connect tools and services

- Check the [connection status](/core/agents#connections) under **Accounts and services**. To change read access, open the **Settings** tab and select **Connections › Let agents read**.
- Under **Your own MCP servers**, choose **Add server** to review a local command or an HTTPS endpoint.
- Under **Foundational models**, manage [local models](/core/models) and cloud providers.

### Get node and cluster alerts

In **Connections › Webhooks**, enter an HTTPS endpoint you control, select **node state** or **cluster health** and choose **Add endpoint**. Save the signing secret securely when Core shows it. Choose **Test** to send a signed ping, then check **Recent deliveries**.

### Set work preferences

Under **Work**, set hours, power requirements, allowed data and [training consent](/core/groups#train-together) for this computer.

## Advanced controls

Turn on **High-control mode** under **App** or in the account menu to see **Node › Advanced**, **Agent › Learn** and other [advanced tabs](/core/tour#settings). This changes which controls you see. Agent permissions stay as you set them.
