---
title: The Agent place, Hermes, goose, and Codex
codex_slug: /core/agents
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/routes/l1.tsx, src/agent/harnessAvailability.ts, src/agent/sessions/, src-tauri/src/lanes/l1/acp_chat.rs, src/surfaces/marketplace/ConnectedTab.tsx, src/components/MediaTray.tsx, src/surfaces/Settings.tsx, docs/releases/v0.6.2.md; pull requests #1771, #1773, #1775, #1780, #1782, #1816, #1848, #1856, #1871, #1872
surfaces: [CORE-agent, CORE-connections]
audited_against_sha: ede3ca63
status: Implemented (pre-audit) in Citrate Core 0.6.2. goose and Codex are a beta. Connector tools are implemented and wired, not runtime-proven against live services. Items marked 0.6.3 are merged on main, not released
created: 2026-12-18T00:00:00Z
branch: docs/062-agents-permissions
author: Larry Klosowski
nav_order: 7.6
---

The **Agent** place is where you work with an agent on your own computer. This page is for members who
want to know which agents Citrate Core 0.6.2 offers, how to pick one, how to run several at once, and what
your agents can reach through your connections. What an agent may do without asking is covered in
[permissions and autonomy](/core/permissions); the cards it waits on in [approvals](/core/approvals).

## What it is

Citrate Core hosts three agent runtimes:

| Agent | What it is | Platforms in 0.6.2 |
|---|---|---|
| Hermes | the agent built into Core, see [Hermes](/core/hermes) | macOS, Linux, Windows |
| goose | a general agent for longer tasks, delivered in Core's bundle | macOS, Linux |
| Codex | a coding agent, delivered in Core's bundle | macOS, Linux |

goose and Codex talk to Core over the Agent Client Protocol (ACP), so Core sits between them and your
computer: it launches them, answers their permission requests, and shows you their cards. They are a beta.
On Windows they say **Not available on Windows yet**: they arrive there once the Windows agent sandbox
does. None of the agents holds a key or can sign.

## How to use it

1. Open **Agent**. The tabs are **Chat**, **Work**, **Setup**, and **Agents**; **Journal** and **Learn**
   appear with **High-control mode** on.
2. Open **Agents** to choose **Which agent answers a new chat**. Each agent says whether it is ready on
   this computer: **Built in** (Hermes), **Ready**, **Not installed**, **Not available on Windows yet**, or
   **Not available in this build**, with the details Core found.
3. Start a chat. Ask in plain language. When the agent wants to change something, a card asks you first.
4. To run more than one, choose **New chat** in the session switcher. You can run up to 4 sessions beside
   the main chat. Each shows **Idle**, **Working**, **Waiting for your approval**, or **Stopped with an
   error**, so a session waiting on you in the background is easy to find.
5. Press **Stop** to end a turn at any time.

> **Screenshot pending.** Slots for the Agents tab with the picker (`/core/agents-picker.png`) and the
> session switcher (`/core/agents-sessions.png`). The SHOTS lane lists finished images in its report.

**Models.** On the local model, goose and Codex finish a turn since 0.6.2. An image or video model is
never started as the chat model: Core says it is an image model and keeps the file. Installed models show
what they can do.

**Codex reads.** In 0.6.2 Codex can read files on your computer without asking, and what it reads goes to
the model you chose. Choose the model with that in mind.

**Folders.** You grant folders in **Settings › Agent**, in the **Terminal & folders** section. Hermes's
file tools and terminal commands stay inside them. Codex can read outside them in 0.6.2, and a command
goose or Codex runs after you approve it is not confined to your grants. See
what folder grants do and do not hold, on [permissions and autonomy](/core/permissions).

## Connections

**Settings › Connections** is one list of the services your agents may use.

- A row says **Connected** only when you are signed in and your agents are offered that connection's
  tools. Otherwise it says **Signed in** or **Not connected**, and the agent column says "Not yet
  available to your agent."
- Each row has its own **Sign in**.
- Every change an agent makes through a connection asks you first, on a card.
- GitHub, Notion, Google Drive, Google Sheets, and Google Calendar reach agents through Core's one
  gateway, which writes each call to its audit log before it is sent. This is implemented and wired; no
  live call to these services has been recorded as proven yet. Google connections work only for accounts
  on Citrate's test list while Google reviews the app.
- Slack, Asana, and HubSpot do not connect in 0.6.2.
- Signing in to remote MCP servers is not turned on in 0.6.2; those rows say so.
- A connection made before 0.6.2 starts with agent reads off. The switch to turn them on is not on screen
  in 0.6.2 (citrate-core issue #1891).

## Images, video, and voice

- Images and video in a chat show inline, including images you generate. They are stored sealed on this
  device, up to 5 GB. When full, the oldest unpinned items are removed first. Pin an item to keep it, or
  use **Delete all media** in the media tray, which asks first.
- **Read aloud** uses your system's voices where it can, and says why when it cannot speak.

## Coming in 0.6.3

Merged on main, not released, and not yet run in the packaged app:

- **Long turns.** In 0.6.2 an agent turn longer than 12 seconds fails with "timed out after 12000ms", and
  the next message may say a turn is already running. From 0.6.3 a turn runs until it finishes or you
  press Stop (#1871).
- **Hermes hands a task to Codex** (#1872). Hermes can pass one coding task to Codex on this computer, in
  a folder you granted. One card shows the folder, the exact task, and whether Codex may write; nothing
  starts until you approve. Codex works read-only unless you approve writing, and then in its own git
  worktree when the folder is a repository. Stop cancels the task.
- **Runtime sign-off and modes**, described in [permissions and autonomy](/core/permissions).
- **Waiting cards and the inbox**, described in [approvals](/core/approvals).

## Design rationale

Core stays between every agent and your computer so that one set of rules applies whichever agent you
pick: the same cards, the same record of what was allowed, and the same Stop. An
agent that tries to switch itself into a more permissive mode is stopped, and you are told. A connection
row says **Connected** only when an agent can really use it, so the list never claims more than works.

## Failure modes

- **An agent is not ready.** The Agents tab says why, in Core's words. A missing runtime is reported, not
  hidden.
- **A long turn is cut off (0.6.2).** Keep requests small and press Stop before you send again. Fixed in
  0.6.3.
- **A connection does not reach the agent.** Check the row's state and the agent column.
- **The media store is full.** The oldest unpinned items are removed first. Pin what you want to keep.

## Source and verification

Runtimes and platforms: citrate-core `src-tauri/src/lanes/l1/acp_chat.rs` (goose and Codex not on
Windows; `ACP_CHAT` on; Hermes over ACP off). Picker: `src/agent/harnessAvailability.ts` (#1771).
Sessions: `src/agent/sessions/sessionsModel.ts` (#1782). Connections: `ConnectedTab.tsx` (#1773, #1780)
and the gateway (#1775). Media: `src/components/MediaTray.tsx` (#1856). Proof levels per
`docs/releases/v0.6.2.md`. Status: **Implemented**, pre-audit.
