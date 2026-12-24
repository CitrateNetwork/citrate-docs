---
title: Review agent requests and signatures
codex_slug: /core/approvals
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/ceremony.rs, src-tauri/src/lanes/l1/acp_permission.rs, src-tauri/src/lanes/l1/node_write_gate.rs, src-tauri/src/lanes/l1/connector_tools.rs, src-tauri/src/lanes/l1/hermes_waiting.rs, src/notify/sources/, src/shell/FullAutonomyBanner.tsx, src/agent/modes/DoneWithoutAsking.tsx
surfaces: [CORE-agent, CORE-inbox, CORE-ceremony]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-18T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski
nav_order: 7.8
---

If a task pauses, open the bell and choose **Waiting on you**. You can also open the session marked **Waiting for your approval**. Read the request in that chat before you decide.

## Answer an action card

Check which agent made the request, what it intends to do and which folder, service or account it will use.

- **Allow** approves this request once.
- **Allow for this session**, when offered, covers the same kind of request for the rest of this session.
- **Deny** refuses the request.
- **Stop** ends the turn and closes the session's outstanding cards. Changes already made stay in place.

An agent action card waits until you answer or end the session. A connected app request can have a deadline. If it expires, Core refuses the request. Notifications take you to the card so you can review it in context.

## Review a signature

A tool permission cannot authorize a signature. For a [transfer](/core/wallet), node enrollment or guardian change, review the member account request separately. Confirm the action, account, destination, amount and fee payer where relevant. If Core shows raw data you cannot interpret, decline it.

An agent can prepare a request for you. Account signing still needs your approval, even with **Full autonomy** enabled.

## Check what ran

Under **Settings › Agent › 1 · Switches**, open **Done without asking** for recent actions covered by your [permissions](/core/permissions). Open **3 · Records** to review recorded decisions and spending. For an action that did not run, inspect the reply and the relevant approval before trying again.
