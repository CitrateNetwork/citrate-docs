---
title: Approvals, the cards your agent waits on
codex_slug: /core/approvals
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/ceremony.rs, src-tauri/src/lanes/l1/acp_permission.rs, src-tauri/src/lanes/l1/node_write_gate.rs, src-tauri/src/lanes/l1/connector_tools.rs, src-tauri/src/lanes/l1/hermes_waiting.rs, src/notify/sources/; pull requests #1711, #1774, #1782, #1879, #1882; AUTONOMY-REVIEW part 1 (core f4bd0090)
surfaces: [CORE-agent, CORE-inbox, CORE-ceremony]
audited_against_sha: ede3ca63
status: Implemented (pre-audit) in Citrate Core 0.6.2. Waiting cards and the approvals inbox are merged on main and coming in 0.6.3, not yet runtime-proven
created: 2026-12-18T00:00:00Z
branch: docs/062-agents-permissions
author: Larry Klosowski
nav_order: 7.8
---

An approval is the moment Citrate Core stops and asks you before something happens. This page is for
members who want to know which approvals exist, what each one shows, how long it waits, and what happens
when you are away from the screen. How much your agent may do without asking is a separate setting,
covered in [permissions and autonomy](/core/permissions).

## What an approval is

Every approval is a HIC (Human In Control) gate. The agent proposes; Core shows you the proposal; nothing
happens until you answer. There are two kinds, and they never mix:

- **A signature.** Anything that signs, moves value, or touches your keys goes through the Signature
  Ceremony. One approval yields exactly one signature. No mode, profile, or setting turns this into an
  automatic step.
- **An action card.** Everything else that has an effect, such as writing a file, running a command,
  calling a connected app, or a node action, shows a card that says what will happen. You allow it once,
  or deny it.

## The cards you will see

| Card | Where it comes from | What you choose |
|---|---|---|
| Signature Ceremony | any signing request, from you, an agent, or a background service (a member account call is signed through the member account review below) | approve or reject one signature |
| Member account review | a send, a training-round join or withdrawal, or another call from your member account | approve after reading the decoded call, or reject |
| Agent action card | Codex, goose, or Hermes asking to edit, run, or reach something | allow once, or deny |
| Node action card | Hermes proposing a node action through its node tools (since 0.6.1) | approve, then it runs; or deny |
| Connected app card | an agent asking to change something through a connection, such as a sheet or a calendar | allow once, or deny |

**What a member account review shows.** Since 0.6.2 the review before a member account call shows the
call decoded into plain terms. If Core cannot decode it, it shows the raw call and asks you to
acknowledge that you are approving raw data. Only acknowledge it if you know exactly what it does.

**Allow once means once.** An action card answers one request. The agent asks again for the next one.

## Answering from several sessions

Since 0.6.2 you can run several agent sessions at once. The session switcher marks any session that is
waiting for your approval, so a card in a background session is not lost. Open that session to see its
card.

> **Screenshot pending.** Slot for an agent action card in the chat
> (`/core/approvals-agent-card.png`) and for the switcher with a waiting session
> (`/core/approvals-session-switcher.png`). The SHOTS lane lists finished images in its report.

## How long a card waits

In Citrate Core 0.6.2:

- An agent action card from Codex, goose, or Hermes over ACP ends after 15 minutes without an answer,
  and the agent is told the request was cancelled.
- A Hermes card raised by its own sidecar (a command, a file action, or an MCP call) waits 5 minutes,
  then counts as declined.
- A connected app card carries its own deadline.

No card is ever answered on your behalf. A card that runs out of time is a refusal, never an approval.

**Coming in 0.6.3 (merged on main, not released).** An agent action card from Codex, goose, or Hermes
over ACP waits for you with no deadline, so you can step away during a long task and come back to a
paused run rather than a declined one (#1879). The card says the run is paused and waiting for you. It
closes when you answer, when the session ends, or when you press Stop; Stop withdraws the card, so a
late Approve cannot reach a stopped run. One session can hold at most 4 open cards (16 across all
sessions); a further request from that session is denied. Connected app cards and Hermes's own sidecar
cards keep their deadlines, and a connected app card in the inbox says when it ends.

## The approvals inbox and notifications

**Coming in 0.6.3 (merged on main, not released).**

- Every open agent action card appears in the inbox as a **Waiting on you** item that opens the chat
  (#1879).
- A Hermes session waiting on one of its own cards appears as **Hermes is waiting for your approval**,
  with the number of cards (#1882). This needs a Hermes sidecar that reports its waiting count; until
  that sidecar ships in a release, nothing is listed for Hermes, by design, rather than a guess.
- When the set of waiting items grows, Core posts one operating system notification, subject to your
  notification choices, quiet hours, the operating system's permission, and whether the window is in
  front.
- A notification never carries an approve button. You answer on the card itself, where you can read
  what you are approving.

## Design rationale

Approvals are the one place where the agent's speed meets your judgment, so they are built to be hard to
answer by accident and easy to find. Signing keeps its own ceremony because a broadcast transaction cannot
be undone. Cards answer one request at a time because a standing "yes" is what a misled agent would aim
for; standing permission exists, but only as a separate, signed setting on
[permissions and autonomy](/core/permissions). Notifications carry no approve action so that a glance at
a phone or a lock screen never approves anything.

## Failure modes

- **You are away.** In 0.6.2 a card times out and the request is refused. From 0.6.3 an agent action
  card waits instead.
- **A locked account.** A signing request fails closed. Unlock the account and ask the agent again.
- **An undecoded call.** The review shows raw data and requires an explicit acknowledgement. When in
  doubt, reject.
- **The agent stops.** A card whose session has ended closes, and nothing it asked for runs later.
- **Too many open cards.** From 0.6.3, a session with 4 cards open is refused a fifth until you answer
  one.

## Source and verification

Signature Ceremony: citrate-core `src-tauri/src/ceremony.rs`. Agent cards: `acp_permission.rs`. Node
action cards: `node_write_gate.rs` (#1711). Member account review: #1774. Session switcher: #1782.
Waiting cards and the inbox: #1879 and #1882 on main at `ede3ca63`. Status: **Implemented**, pre-audit,
in 0.6.2; the 0.6.3 items are merged, tested in unit and interface tests, and not run in the packaged
app.
