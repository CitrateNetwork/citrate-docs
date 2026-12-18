---
title: Permissions and autonomy, how much your agent does without asking
codex_slug: /core/permissions
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/agent/hic.ts, src-tauri/src/lanes/l2/hic/ (engine.rs, level.rs, envelope.rs, harness_map.rs, runtime_profile, autonomy_modes), src-tauri/src/agent_grants.rs, src-tauri/src/hermes_auto_approve.rs, src-tauri/src/chat_route.rs; pull requests #1872 to #1885; AUTONOMY-REVIEW parts 1, 3 and 4 (core f4bd0090)
surfaces: [CORE-agent, CORE-settings]
audited_against_sha: ede3ca63
status: Implemented (pre-audit) in Citrate Core 0.6.2 as described in "What 0.6.2 does". Runtime permission profiles and autonomy modes are merged on main and coming in 0.6.3, not yet runtime-proven
created: 2026-12-18T00:00:00Z
branch: docs/062-agents-permissions
author: Larry Klosowski
nav_order: 7.7
---

Your agent asks before it acts, and you decide how often it has to ask. This page is for members who want
to know exactly what their agent may do on its own in Citrate Core 0.6.2, what changes in 0.6.3, and
what no setting can ever hand over. The cards themselves are described in [approvals](/core/approvals).

## What it is: HIC levels

Citrate Core measures control with HIC (Human In Control) levels. Core's engine is the only thing that
decides whether an action runs or asks, and it writes a record of the decision before the action runs.

| Level | Name in the app | What the app says it means |
|---|---|---|
| HIC-0 | HIC-0, observe | Your agent reads only. It proposes and changes nothing. |
| HIC-1 | HIC-1, ask each time | Your agent proposes actions, and each one waits for your approval. |
| HIC-2 | HIC-2, within your limits | Once you sign limits (which actions, which folders, a budget and an end date), your agent acts inside them. Until then it asks each time. |
| HIC-3 | HIC-3, sandboxed | Your agent works without asking inside a sandbox and its own work folder. If this computer cannot enforce the sandbox, it asks each time. See [the agent sandbox](/core/agent-sandbox). |
| HIC-X | HIC-X (stopped) | A state Core puts a session in when something is wrong. You never choose it. |

You choose your level on the **Choose your control level** setup card, and change it later in
**Settings › Agent › Switches**; the HIC control in the chat shows the level in force and links there.
Until you choose, and whenever Core cannot read your saved level, your agent runs at HIC-1. Lowering
control takes effect at once.

## What never runs without you

These ask in every level, every mode, and every profile. No setting removes them.

- **Signing, moving value, and your keys.** Every one goes through the Signature Ceremony, or the member
  account review, one approval for one signature.
- **The agent changing its own controls.** Folder grants, HIC level, signed limits, project opt-ins, and
  where your chats are sent can only be changed by you.

## What folder grants do and do not hold

Folder grants bound what Hermes's file tools and terminal commands can reach. They are not a wall around
every agent, and this release has these exceptions:

- **The 24 hour read window.** A setting lets you open a read-only window to your whole computer for up
  to 24 hours, behind a two-step confirmation. While it is open, Hermes can read outside your grants.
- **Codex reads anywhere in 0.6.2.** Codex can read files on your computer without asking, inside or
  outside your grants, and what it reads goes to the model you chose.
- **Approved commands from goose and Codex.** A command goose or Codex runs after you approve its card
  runs in the agent's own process, not in Core's sandbox, so it is not confined to your grants. Read the
  card before you approve it.
- **goose under its 0.6.3 profile.** Once signed, the goose profile lets goose run commands in its
  folder without a card, outside a sandbox; such a command can reach anything your user account can.

## What 0.6.2 does

**Folder grants.** A grant is read, or read and write. Hermes's file tools and its terminal commands work
inside the folders you grant, with the exceptions listed above.

**Hermes.** Hermes runs a short list of harmless commands without a card (`ls`, `pwd`, `cat`, `head`,
`tail`, `wc`, `git init`). In **Settings › Agent**, in the **Terminal & folders** section, you can let a project run more
without asking: running node scripts, `npm run`, `npm test`, `npx tsc`, Foundry build and test, offline
cargo, and `git status`, `diff`, `add`, and `commit`. These apply in that project's folder only. Once a
session has read untrusted content, such as a web page or a command's output, every action with an effect
asks again for the rest of that session.

**Codex and goose.** In 0.6.2 these run at Ask each time at most. Codex runs in read-only mode and asks
before it edits, runs, or deletes anything; goose asks before each change. Codex can read files on your
computer without asking, and what it reads goes to the model you chose. Choosing HIC-2 or HIC-3 for them
does not widen what they may do in this release.

**HIC-2 and HIC-3 in practice.** You can choose them, but in 0.6.2 the only action a signed limit covers
is a Hermes terminal command in a granted folder, and no agent session is started inside the sandbox yet,
so HIC-3 behaves as Ask each time. The level view says so. This is the honest state of the release, not a
fault on your machine.

**Where your chats go.** In **Local only**, nothing is sent off your computer. In **Ask first**, one
consent covers one message you send, up to 8 model calls, for 10 minutes.

## Coming in 0.6.3: runtime permission profiles

**Merged on main, not released, and not yet run in the packaged app** (#1873, #1874, #1875, #1878).

The first time you start a session with Codex, goose, or Hermes, Core shows a sign-off screen for that
runtime before it starts. You read what the runtime may do without asking, then choose **Sign and start**
or **Ask me each time instead**. Asking each time stores nothing.

| Runtime | Default profile | What runs without a card once signed |
|---|---|---|
| Codex | Coding in a repo | file edits and local git in the session's own copy of the repo |
| goose | Long tasks | file edits, and commands when the profile allows them, in the folder you pick |
| Hermes | Everyday and projects | file edits and local git |

In every profile, deleting files, pushing code, opening pull requests, installing packages, network
access, writes to connected apps, signing, money, and keys still ask. goose's commands are not run in a
sandbox on this version: a command it runs can reach anything your user account can, so pick its folder
with care.

What else holds:

- Core answers the runtime's permission requests from your signed profile. Codex and goose are launched
  so that they never decide for themselves.
- A session level you set, a HIC-0 default, a quarantine, or a damaged profile file always wins over
  the profile. A damaged file reads as no profile, never as the last good one.
- Each sign-off, change, and revoke is recorded before it takes effect. A running session picks up a
  narrowing or a revoke at its next request.
- There is no screen yet to change a signed profile, and "Ask me each time instead" is remembered until
  the app restarts.

> **Screenshot pending.** Slot for the Codex sign-off screen (`/core/permissions-signoff-codex.png`). The
> SHOTS lane lists finished images in its report.

## Coming in 0.6.3: how your agent asks

**Merged on main, not released, and not yet run in the packaged app** (#1885).

**Settings › Agent › Switches** gains a **How your agent asks** switch with three modes:

| Mode | What runs without a card |
|---|---|
| Ask each time | nothing with an effect. This is the default. |
| Auto for safe actions | reading files, editing files, running commands, and local git in the folders you granted for writing, for 1 to 24 hours (8 by default) |
| Approve the plan | the steps of a plan you write and approve: its folders, its actions, for its hours (3 by default) |

A plan names a goal, folders, actions, hours, and steps. It may list pushing, installing packages, the
internet, connected apps, sending messages, or spending, but those never run without asking: the plan
card lists them under **Still asks you**. A plan that names a folder outside your write grants, or a word
Core does not understand, is refused with the reason.

**Done without asking** lists the most recent 50 actions Core allowed without a card, newest first, so
you can review what happened while you were away. Every live set of limits has a **Revoke**.

When modes first ship, the panel says plainly what they cover. A mode covers Hermes's terminal
commands in your granted folders, and after your agent reads a web page or a command's output it asks
again. Codex and goose are governed by their runtime profiles above, not by the mode.

Also coming in 0.6.3:

- **Local git branches for Hermes** (#1881). In **Settings › Agent**, **Terminal & folders**, a project can
  let Hermes create and switch local git branches without asking. Push and pull requests always ask.
  This appears once the Hermes sidecar that knows the rule ships.
- **Hermes hands a task to Codex** (#1872). Hermes can pass one coding task to Codex in a folder you
  granted. One card shows the folder, the exact task, and whether Codex may write. Codex works read-only
  unless you approve writing, and then in its own copy of the repository; each change it wants still
  asks.

## Design rationale

Longer work needs fewer interruptions, but a standing "yes" is exactly what a misled agent would aim
for. So standing permission is never a hidden default. It is a document you read and sign, scoped to
folders you granted, limited in time, recorded before it acts, and revocable at once. Core stays the one
that answers every runtime's requests, rather than switching a runtime into its own unattended mode, so
the record, the revoke, and Stop keep working whatever the runtime does.

## Failure modes

- **Untrusted content.** A web page or a file can try to steer the agent. After a session reads
  untrusted content, every action with an effect asks again for the rest of that session, local file
  writes included. Core treats every Codex and goose session as having read untrusted content.
- **goose commands outside a sandbox.** In 0.6.3's profile, a goose command can reach anything your user
  account can. Keep its folder narrow.
- **A damaged settings file.** A damaged level or profile file is read as Ask each time, never as wider
  permission.
- **An agent tries to widen itself.** A runtime that switches its own mode is stopped and you are told.

## Source and verification

HIC levels: citrate-core `src/agent/hic.ts` and `src-tauri/src/lanes/l2/hic/level.rs`. The 0.6.2 state is
read from source at the 0.6.2 release (`f4bd0090`) in the lead's AUTONOMY-REVIEW; it is read from code,
not measured in the packaged app. The 0.6.3 items are merged pull requests on main at `ede3ca63`, each
tested in unit and interface tests and none run against live Codex or goose in the packaged app. Status:
**Implemented**, pre-audit.
