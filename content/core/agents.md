---
title: Work with Hermes, goose and Codex
codex_slug: /core/agents
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/agent/harnessAvailability.ts, src/agent/sessions/, src-tauri/src/lanes/l1/acp_chat.rs, src/surfaces/marketplace/ConnectedTab.tsx, src/components/MediaTray.tsx, src/surfaces/Settings.tsx, release/agents.lock.json, src/components/AgentChat.tsx, src/shell/Sidebar.tsx
surfaces: [CORE-agent, CORE-connections]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-18T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski
nav_order: 7.6
---

Open **Agent › Agents** and choose **Which agent answers a new chat**. Pick an agent marked **Built in** or **Ready**, then start **New chat**. The choice applies to new conversations.

| Agent | Good for | Platforms |
|---|---|---|
| [Hermes](/core/hermes) | Asking about your node, planning work and using local tools | macOS, Linux, Windows |
| goose | Longer tasks with files and commands | macOS, Linux |
| Codex | Working on code in a project folder | macOS, Linux |

## Start a session

1. Open **Agent › Chat**. Try “What block height is my node at, and how many peers can it see?”
2. Open **⋯ › Advanced** to inspect the model, steps and sources behind a reply. Return to **Simple** for the conversation alone.
3. Review any [approval cards](/core/approvals). Use **Stop** to end the current turn.

The session switcher supports up to four additional sessions alongside the main chat. Choose a session marked **Waiting for your approval** to see the request. **Agent › Work** shows tasks and **Agent › Setup** holds the checklist.

## Work on files

Grant a project folder under **Settings › Agent › 2 · Details › Terminal & folders**. Start with read access if you only want a review. Check the model you chose before sharing private code with it. See [folder permissions](/core/permissions).

Hermes can offer to pass a coding task to Codex. Review the task, folder and write access together. A task that writes requires a signed Codex profile and runs in a separate Git worktree. On Linux, Codex stays read-only if its own sandbox cannot start.

## Connections

Open **Connections** in the sidebar or **Settings › Connections**. Choose **Sign in** beside a service and complete its sign-in.

| Status | Meaning |
|---|---|
| **Connected** | Core can offer tools for this service to your agents. |
| **Signed in** | Core has a session with the service. Check the agent column for available tools. |
| **Not connected** | Sign in if the service is available for your account. |

In the gear's **Settings** tab, find **Connections** and set **Let agents read** for each service. A connected service can still have reading turned off. Review changes to a connected app on the approval card before allowing them.

## Images, video and voice

Images and videos appear inline. Core stores up to 5 GB of chat media on this device and removes the oldest unpinned items first. Pin items you want to keep. **Delete all media** asks for confirmation. **Read aloud** uses your system voices.
