---
title: Getting started with Citrate Core
codex_slug: /core/getting-started
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/onboarding/Onboarding.tsx, src/onboarding/SetupBadge.tsx, src/setup/cards/autoSafe.tsx, src/fl/trainTogetherCard.ts, src/setup/firstRun/firstRun.ts, src/setup/firstRun/HicStep.tsx, src/setup/registry.ts, src/setup/cards/ (index.ts, controlLevel.tsx, money/), src/App.tsx, src/shell/Sidebar.tsx, docs/releases/v0.6.9.md
surfaces: [CORE-onboarding, CORE-setup]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-26T00:00:00Z
branch: codex/almanac-canonical-dec26
author: Citrate team
nav_order: 2
---

Open [Citrate Core](/core/install) and choose **Join the network**. Have your browser ready for sign-in. You can finish setting up your node, model and membership after you open the workspace.

![Citrate Core 0.6.8 alpha on Linux shows Join the network on the welcome screen.](/images/core/0.6.8/welcome.webp)

*Core 0.6.8.*

## Sign in

If a friend sent you a [group invite](/core/groups#join-a-group), you can open it here before signing in.

1. Under **Sign in with your Citrate identity**, choose **Continue in your browser**.
2. Check that the browser shows `auth.citrate.ai`. Sign in or create a Citrate identity. Keep Core open so the browser can return you to the app.
3. Back in Core, choose **Continue**.

![The sign-in screen shows Have an invite? above Continue in your browser, with the setup steps on the left.](/images/core/0.6.8/sign-in.webp)

*Core 0.6.8.*

## Choose your control level

Your control level determines when your agent asks for permission. Select a level and choose **Review this level**. Read what the agent can do, then choose **Confirm this level** or **Back**.

| Level | What happens |
|---|---|
| HIC-0 | The agent can observe and read. It cannot make changes. |
| HIC-1 | You review each action before it runs. |
| HIC-2, Auto for safe actions | The agent can read, edit and use local Git in a folder you grant. Sending data out, spending and publishing require your approval. |
| HIC-3 | Requires an enforced [sandbox](/core/agent-sandbox). Bundled agent sessions fall back to HIC-1 and ask each time. |

Core preselects **Auto for safe actions**. On macOS and Linux, confirming it grants access to `Citrate Workspace`. On Windows, choose **Not now**, then grant a folder for writing in **Settings › Agent › 2 · Details › Terminal & folders** before choosing Auto.

If you choose **Not now**, the agent starts at HIC-1. You can return to **Agent › Setup › Choose your control level** at any time. See [permissions and autonomy](/core/permissions) for the limits of each level.

## After onboarding

Open **Agent › Setup** and choose a task. The checklist shows what is ready and what still needs your attention.

- **Join a group** if someone sent you an [invite](/core/groups). You can read and send messages while your node syncs.
- **Sync your node** to follow the network. The first sync can take several hours. Check progress in [Node › Status](/core/run-a-node).
- **Get a local model** to run your agent on this computer. Allow about 4.6 GB for the download. Then choose **Check your agent's setup** and try a prompt in [Agent › Chat](/core/agents).
- **Link a machine** to [connect a second computer](/core/fleet-wizard).

The badge in the lower-right corner tracks seven [membership steps](/core/membership), from signing in to seeing a block from your node. Open **Membership** to review a pending step. You can use the workspace without enrolling as a block producer.
