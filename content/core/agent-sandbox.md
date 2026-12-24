---
title: Check how an agent is isolated
codex_slug: /core/agent-sandbox
tier: public
org_scope: ~
source_kind: authored
source: citrate-agent-runtime/agent-shell/src/agent_sandbox.rs, agent_sandbox_windows.rs, windows_refusal.rs, sandbox.rs; citrate-core/src-tauri/src/lanes/l2/hic/sandbox_launch.rs, store.rs
surfaces: [CORE-agent]
audited_against_sha: 61de002a
status: Runtime sandbox implemented, Core 0.6.8 agent sessions use HIC-1 fallback
created: 2026-11-30T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 13
---

Check the control level in chat before giving an agent a task. HIC-3 requires Core to verify that the session launched in an operating system sandbox. In Core 0.6.8, Hermes, goose and Codex sessions fall back to **HIC-1, Ask each time** when you select HIC-3.

## Choose a working folder

1. Open **Settings › Agent › 2 · Details › Terminal & folders**.
2. Grant only the folder the task needs. Use read access for a review.
3. Keep private keys, credentials and unrelated personal files outside that folder. Work in a separate copy of the project if you need to discard changes.
4. Under **1 · Switches**, choose **Ask each time** when you want to review each change.

## Review commands

A folder grant limits Hermes's file tools. It cannot contain everything a program launched from that folder might do. **Auto for safe actions** and **Allow for this session** can let ordinary commands run outside Core's sandbox. Check scripts and their inputs before granting either permission.

- On macOS and Linux, check the approval card to see whether a Hermes command will run in a sandbox.
- On Windows, Hermes terminal commands run without a sandbox.
- goose and Codex run approved commands in their own processes. On Linux, Codex can report read-only access when its own sandbox is unavailable.

For a record of automatic actions, open **Settings › Agent › 1 · Switches › Done without asking**. See [agent permissions](/core/permissions) for how to revoke access.
