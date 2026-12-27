---
title: Work with Hermes, goose and Codex
codex_slug: /core/agents
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/agent/harnessAvailability.ts, src/agent/sessions/, src-tauri/src/lanes/l1/acp_chat.rs, src/surfaces/marketplace/ConnectedTab.tsx, src/surfaces/Connections.tsx, src/surfaces/AgentReadSwitches.tsx, src/components/MediaTray.tsx, src/surfaces/Settings.tsx, release/agents.lock.json, src/components/AgentChat.tsx, src/shell/Sidebar.tsx, src/shell/routes/l1.tsx, src/components/OrchardPicture.tsx, src/shell/FullAutonomyBanner.tsx
surfaces: [CORE-agent, CORE-connections]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-18T00:00:00Z
branch: codex/almanac-canonical-dec26
updated: 2026-12-26T00:00:00Z
author: Larry Klosowski
nav_order: 7.6
---

Open **Agent › Agents** and choose **Which agent answers a new chat**. Pick an agent marked **Built in** or **Ready**, then start **New chat**. The choice applies to new conversations.

| Agent | Good for | Platforms |
|---|---|---|
| [Hermes](/core/hermes) | Asking about your node, planning work and using local tools | macOS, Linux, Windows |
| goose | Longer tasks with files and commands | macOS, Linux |
| Codex | Working on code in a project folder | macOS, Linux |

To give the selected agent a picture on this device, open **Local picture for this agent**. Choose a fruit or upload a PNG, JPEG or WebP up to 1 MB and 4,096 pixels per side. Choose **Restore original** to remove your selection.

If you see **Full autonomy status unknown**, Core cannot confirm whether this mode is still on. Choose **Stop** in the banner and check [Full autonomy](/core/permissions#full-autonomy) before starting a task.

## Start a session

1. Open **Agent › Chat**. Try “What block height is my node at, and how many peers can it see?”
2. Open **⋯** and turn on **Advanced view** to inspect the model, steps and sources behind a reply. Turn it off to return to the simpler view.
3. Review any [approval cards](/core/approvals). Use **Stop** to end the current turn.

The session switcher supports up to four additional sessions alongside the main chat. Choose a session marked **Waiting for your approval** to see the request. **Agent › Work** shows tasks and **Agent › Setup** holds the checklist.

## Work on files

Grant a project folder under **Settings › Agent › 2 · Details › Terminal & folders**. Start with read access if you only want a review. Check the model you chose before sharing private code with it. See [folder permissions](/core/permissions).

Hermes can offer to pass a coding task to Codex. Review the task, folder and write access together. A task that writes requires a signed Codex profile and runs in a separate Git worktree. On Linux, Codex stays read-only if its own sandbox cannot start.

## Connections

1. Open **Connections** in the sidebar. Scroll past [Social identity](/core/settings#link-a-social-account) to **Accounts and services**.
2. Choose **Sign in** beside GitHub, Notion, Google Drive, Google Sheets or Google Calendar. Google services require an account on the app's test list.
3. In your browser, check the account and requested permissions. If you approve, return to Core and read the status beside the service.

| Status | Meaning |
|---|---|
| **Connected** | Core can offer tools for this service to your agents. |
| **Signed in** | Core saved the sign-in on this computer. The service row explains what the agent still needs. |
| **Not connected** | Sign in if the service is available for your account. |

In the gear's **Settings** tab, find **Connections** and turn on **Let agents read** only for services your agent needs. A connected service can still have reading turned off. Review changes to a connected app on the [approval card](/core/approvals) before allowing them.

## Images, video and voice

Images and videos appear inline. Core stores up to 5 GB of chat media on this device and removes the oldest unpinned items first. Pin items you want to keep. **Delete all media** asks for confirmation. **Read aloud** uses your system voices.

## Find images from saved chats

In **Agent › Chat**, open **Chat options › History › Gallery**. Choose **Open chat** under an image to return to its conversation. Use **Image setup** to configure an image engine.

![The Gallery tab in chat history shows an empty state and the Image setup link.](/images/core/0.6.10/chat-gallery.webp)
