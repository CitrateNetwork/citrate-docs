---
title: Permissions and autonomy, how much your agent does without asking
codex_slug: /core/permissions
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/agent/hic.ts, src-tauri/src/lanes/l2/hic/ (engine.rs, level.rs, envelope.rs, harness_map.rs, runtime_profile, autonomy_modes), src-tauri/src/agent_grants.rs, src-tauri/src/hermes_auto_approve.rs, src-tauri/src/chat_route.rs, src-tauri/src/lanes/l2/hic/command_check.rs, src/agent/modes/, src/setup/cards/controlLevel.tsx, src/shell/FullAutonomyBanner.tsx; pull requests #1872 to #1885, #1931, #1934; AUTONOMY-REVIEW parts 1, 3 and 4 (core f4bd0090)
surfaces: [CORE-agent, CORE-settings]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit) in Citrate Core 0.6.6
created: 2026-12-18T00:00:00Z
branch: docs/066-core-features
updated: 2026-12-22T00:00:00Z
author: Larry Klosowski
nav_order: 7.7
---

Your agent asks before it acts, and you decide how often it has to ask. This page is for members who want
to know exactly what their agent may do on its own in Citrate Core 0.6.6, and what no setting can ever
hand over. The cards themselves are described in [approvals](/core/approvals).

## What it is: HIC levels

Citrate Core measures control with HIC (Human In Control) levels. Core's engine is the only thing that
decides whether an action runs or asks, and it writes a record of the decision before the action runs.

| Level | Name in the app | What the app says it means |
|---|---|---|
| HIC-0 | HIC-0, observe | Your agent reads only. It proposes and changes nothing. |
| HIC-1 | HIC-1, ask each time | Your agent proposes actions, and each one waits for your approval. |
| HIC-2 | HIC-2, Auto for safe actions | Your agent reads, edits, and uses local git in your workspace folder without asking. Anything that leaves this computer, money, keys, and publishing still ask you. |
| HIC-3 | HIC-3, sandboxed | Your agent works without asking inside a sandbox and its own work folder. If this computer cannot enforce the sandbox, it asks each time. See [the agent sandbox](/core/agent-sandbox). |
| HIC-X | HIC-X (stopped) | A state Core puts a session in when something is wrong. You never choose it. |

You choose your level at first run or on the **Choose your control level** setup card, and change it later
in **Settings › Agent › 1 · Switches**; the HIC control in the chat shows the level in force and links there.
Since 0.6.4 the chooser preselects **HIC-2, Auto for safe actions** over your `Citrate Workspace` folder, and
the mode renews while you use Core. A preselected level is a suggestion: nothing changes until you confirm
it. Until you choose, and whenever Core cannot read your saved level, your agent runs at HIC-1. Lowering
control takes effect at once.

## What never runs without you

These ask in every level, every mode, and every profile. No setting removes them.

- **Signing, moving value, and your keys.** Every one goes through the Signature Ceremony, or the member
  account review, one approval for one signature.
- **Publishing and writes to connected apps.**
- **The agent changing its own controls.** Folder grants, HIC level, signed limits, project opt-ins, and
  where your chats are sent can only be changed by you.

## What folder grants do and do not hold

Folder grants bound what Hermes's file tools can reach and where commands may write without asking. They
are not a wall around every agent, and this release has these exceptions:

- **The 24 hour read window.** A setting lets you open a read-only window to your whole computer for up
  to 24 hours, behind a two-step confirmation. While it is open, Hermes can read outside your grants.
- **Ordinary commands run outside Core's sandbox.** Under Auto for safe actions or Allow for this session,
  an ordinary command from Hermes, Codex, or goose runs without Core's sandbox. Core first reads the whole
  command and lets it run only if every path it writes or deletes is inside your granted folders. That
  reading is best effort: a script the command runs, a variable, or an encoding can hide what it does.
- **Approved commands from goose and Codex.** A command goose or Codex runs after you approve its card
  runs in the agent's own process, not in Core's sandbox, so it is not confined to your grants. Read the
  card before you approve it.
- **goose commands.** goose commands are not sandboxed and can install packages if you allow it; the
  sign-off screen says so.

## How your agent asks

**Settings › Agent › 1 · Switches** holds the **How your agent asks** switch, with three modes (0.6.3):

| Mode | What runs without a card |
|---|---|
| Ask each time | nothing with an effect |
| Auto for safe actions | reading and editing files, ordinary commands such as builds, tests, and local git, in the folders you granted for writing, for 1 to 24 hours (8 by default); since 0.6.4 it is the preselected default over your workspace folder and renews while you use Core |
| Approve the plan | the steps of a plan you write and approve: its folders, its actions, for its hours (3 by default) |

Under Auto for safe actions these still ask (0.6.4, `command_check.rs`): pushing code and pull requests,
anything that sends data out (an upload, a POST, `scp`, `rsync` to a remote), package installs, `sudo`,
deletes or writes outside your granted folders, and control of the screen or other apps. After your agent
reads a web page, a command's output from the network, or a connected app, its commands ask again for the
rest of that session. Since 0.6.4 Core tracks for each Codex and goose session whether it has read untrusted
content, as it does for Hermes, and the workspace allowance covers their sessions inside that folder.

Since 0.6.4 Hermes no longer asks before saving a memory or a journal entry at Auto for safe actions, and an
agent's approval card can offer **Allow for this session**.

A plan names a goal, folders, actions, hours, and steps. It may list pushing, installing packages, the
internet, connected apps, sending messages, or spending, but those never run without asking: the plan card
lists them under **Still asks you**. A plan that names a folder outside your write grants, or a word Core does
not understand, is refused with the reason.

**Done without asking** lists the most recent 50 actions Core allowed without a card, newest first, so you can
review what happened while you were away. Every live set of limits has a **Revoke**. Revoke stops the next
action; a command already running finishes.

**Fewer questions from your agent.** An install set up before 0.6.4 is never moved to Auto for safe actions
silently: a setup card offers the switch once, names the folder, and changes nothing until you confirm.

**On Windows**, setup does not grant the `Citrate Workspace` folder by itself yet. Grant a folder for writing
in **Settings › Agent › 2 · Details › Terminal & folders** first.

## Full autonomy

In Agent settings you can let the agents you choose act without asking for 1 to 8 hours (2 by default), since
0.6.3. You type a confirmation phrase and confirm a second time. Only an agent whose signed profile allows
Auto for safe actions can be chosen, and it stays inside that profile's folders and internet rule. Signing,
money, keys, pushes, and messages to people always ask, and anything else outside its limits waits on a card.
A banner on every screen shows the time left and a **Stop** button; quitting Core also ends it. Changes are not
undone automatically, so keep Git or your backups.

## Runtime permission profiles

The first time you start a session with Codex, goose, or Hermes, Core shows a sign-off screen for that runtime
before it starts (0.6.3). You read what the runtime may do without asking, then choose **Sign and start** or
**Ask me each time instead**. Asking each time stores nothing.

| Runtime | Default profile | What runs without a card once signed |
|---|---|---|
| Codex | Coding in a repo | file edits and local git in the session's own copy of the repo |
| goose | Long tasks | file edits, and commands when the profile allows them, in the folder you pick |
| Hermes | Everyday and projects | file edits and local git |

In every profile, deleting files, pushing code, opening pull requests, installing packages, network access,
writes to connected apps, signing, money, and keys still ask, except where a mode above lets an ordinary
command run.

What else holds:

- Core answers the runtime's permission requests from your signed profile. Codex and goose are launched so
  that they never decide for themselves.
- A session level you set, a HIC-0 default, a quarantine, or a damaged profile file always wins over the
  profile. A damaged file reads as no profile, never as the last good one.
- Each sign-off, change, and revoke is recorded before it takes effect. A running session picks up a narrowing
  or a revoke at its next request.

> **Screenshot pending.** New slots for the Codex sign-off screen (`/core/permissions-signoff-codex-066.png`),
> the How your agent asks switch (`/core/permissions-modes-066.png`), and the full autonomy banner
> (`/core/full-autonomy-banner-066.png`). The SHOTS lane lists finished images in its report.

## Folders, projects, and where your chats go

**Folder grants.** A grant is read, or read and write, in **Settings › Agent › 2 · Details › Terminal &
folders**. A project there can let Hermes create and switch local git branches without asking; push still
asks.

**Hermes's harmless commands.** Hermes runs a short list of harmless commands without a card at any level
(`ls`, `pwd`, `cat`, `head`, `tail`, `wc`, `git init`).

**HIC-3.** No agent session is started inside Core's sandbox yet, so HIC-3 behaves as Ask each time. The level
view says so. See [the agent sandbox](/core/agent-sandbox).

**Where your chats go.** In **Local only**, nothing is sent off your computer. In **Ask first**, one consent
covers one message you send, up to 8 model calls, for 10 minutes.

## Design rationale

Longer work needs fewer interruptions, but a standing "yes" is exactly what a misled agent would aim
for. So standing permission is never a hidden default. It is a document you read and sign, scoped to
folders you granted, limited in time, recorded before it acts, and revocable at once. Core stays the one
that answers every runtime's requests, rather than switching a runtime into its own unattended mode, so
the record, the revoke, and Stop keep working whatever the runtime does.

## Failure modes

- **Untrusted content.** A web page or a file can try to steer the agent. After a session reads untrusted
  content, every action with an effect asks again for the rest of that session, local file writes included.
- **Commands outside the sandbox.** Under Auto for safe actions an ordinary command runs outside Core's
  sandbox, and Core's reading of it is best effort. Keep granted folders narrow and keep Git or backups.
- **goose commands outside a sandbox.** A goose command can reach anything your user account can. Keep its
  folder narrow.
- **A damaged settings file.** A damaged level or profile file is read as Ask each time, never as wider
  permission.
- **An agent tries to widen itself.** A runtime that switches its own mode is stopped and you are told.

## Source and verification

HIC levels: citrate-core `src/agent/hic.ts` and `src-tauri/src/lanes/l2/hic/level.rs`; the HIC-2 preselect:
`src/setup/cards/controlLevel.tsx`; modes: `src/agent/modes/`; the command reading: `command_check.rs`
(#1934); fewer prompts: #1931; full autonomy: `src/shell/FullAutonomyBanner.tsx`. Read from code at
`3ec260d9` (0.6.6) and from the published 0.6.3 and 0.6.4 notes. Status: **Implemented**, pre-audit.
