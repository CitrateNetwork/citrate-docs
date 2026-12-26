---
title: Set agent permissions and autonomy
codex_slug: /core/permissions
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/agent/hic.ts, src-tauri/src/lanes/l2/hic/ (engine.rs, level.rs, envelope.rs, harness_map.rs, runtime_profile, autonomy_modes, command_check.rs, sandbox_launch.rs), src-tauri/src/agent_grants.rs, src-tauri/src/hermes_auto_approve.rs, src-tauri/src/chat_route.rs, src/agent/modes/, src/setup/cards/controlLevel.tsx, src/shell/FullAutonomyBanner.tsx
surfaces: [CORE-agent, CORE-settings]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-18T00:00:00Z
branch: codex/almanac-canonical-dec26
updated: 2026-12-26T00:00:00Z
author: Larry Klosowski
nav_order: 7.7
---

Your control level determines which actions an agent can take on its own. Check the level shown in chat, then open **Settings › Agent › 1 · Switches** to change it. The HIC label stands for Human in Control.

## Choose a level

| Level | What to expect |
|---|---|
| HIC-0, Observe | Read-only access. |
| HIC-1, Ask each time | The agent waits for your approval before taking an action that changes something. |
| HIC-2, Auto for safe actions | The agent can edit files and run ordinary commands in folders you grant for writing. |
| HIC-3, Sandboxed | Requires an enforced [session sandbox](/core/agent-sandbox). Bundled sessions in 0.6.8 use HIC-1 when you select this level. |
| HIC-X, Stopped | Core has stopped the session. Review the reason before restarting. |

During [first setup](/core/getting-started#choose-your-control-level), Core suggests HIC-2. Choose **Review this level** to check what will change. Until you confirm a choice, Core uses HIC-1. **High-control mode** only reveals more tabs in the interface.

![The four control levels during setup, with HIC-2 selected and the Not now and Review this level buttons below.](/images/core/0.6.8/control-levels.webp)

*Core 0.6.8.*

## Grant a project folder

Open **Settings › Agent › 2 · Details › Terminal & folders**. Choose a project directory and give it read access or read and write access. On Windows, grant a writable folder here before enabling Auto. Project settings can also allow Hermes to create and switch local Git branches.

Give the agent the smallest directory it needs. Folder grants limit Hermes's file tools. Commands can invoke scripts that access other paths, and approved commands from goose and Codex run in their own processes. Keep secrets outside project folders and review unfamiliar commands before running them.

A separate read-only setting can give Hermes access beyond your folders for up to 24 hours. Check the scope before confirming it.

## How your agent asks

Under **1 · Switches**, open **How your agent asks**.

- **Ask each time** pauses for each change.
- **Auto for safe actions** permits edits, builds, tests and local Git in approved folders. Choose 1 to 24 hours, with 8 as the default. The workspace allowance can renew while you use Core. Hermes can also save memories and journal entries.
- **Approve the plan** lets you specify a goal, folders, actions and duration. Review **Still asks you** before confirming. A plan defaults to three hours.

Auto still asks before pushing code, installing packages, sending data out, running administrator commands or controlling other apps. After an agent reads outside content such as a web page or connected app, commands require review for the rest of that session.

Check **Done without asking** for the 50 most recent automatic actions. **Revoke** applies to the next request. A command already running can finish.

## Agent profiles

On first use, review the profile for Hermes, Codex or goose. **Sign and start** saves the listed permissions. Choose **Ask me each time instead** to continue without saving a profile.

| Agent | Scope to check |
|---|---|
| Hermes | File edits and local Git in your project. |
| Codex | Edits and local Git in the session's copy of the repository. |
| goose | File edits and any permitted commands in your selected folder. |

## Full autonomy

Under **1 · Switches**, choose agents whose signed profiles allow Auto and select a duration from one to eight hours. The default is two hours. Read the limits, type the confirmation phrase and confirm. A banner shows the time left. Use **Stop** or quit Core to end it. Keep backups because ending a session does not undo changes.

[Signing requests](/core/approvals), key operations, transfers, pushes and messages to people still require your approval.

## Where chat goes

Choose **Local only** for on-device model processing. With **Ask first**, one consent covers one message, up to eight model calls and ten minutes. Review web search and [connected services](/core/agents#connections) separately.
