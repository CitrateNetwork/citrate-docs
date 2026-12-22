---
title: The agent sandbox, what it isolates and what it does not
codex_slug: /core/agent-sandbox
tier: public
org_scope: ~
source_kind: authored
source: citrate-agent-runtime/agent-shell/src/agent_sandbox.rs, agent_sandbox_windows.rs, windows_refusal.rs, sandbox.rs; citrate-core/src-tauri/src/lanes/l2/hic/sandbox_launch.rs, store.rs
surfaces: [CORE-agent]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit) in the agent runtime. In Citrate Core 0.6.6 Core does not yet start agent sessions in the sandbox, so no session runs at HIC-3
created: 2026-11-30T00:00:00Z
branch: docs/066-core-features
updated: 2026-12-22T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 13
---

At HIC-3 your agent works without asking you each time, inside an operating system sandbox and its own
work folder. This page is for members who want to know exactly what that sandbox keeps the agent away
from on each platform, and what it does not cover in this version, so nothing here is taken on trust.

## How HIC-3 depends on the sandbox

Core records what each agent launch actually got. A session runs at HIC-3 only when that record says the
sandbox is enforced. A session with no record, a sandbox that is not enforced, or a Core running as root
runs at HIC-1, and the level view says so. HIC-3 never depends on the
agent's own word: the record comes from the sandbox, not from the agent.

> **In Citrate Core 0.6.6.** Core does not yet start Hermes, goose, or Codex sessions inside this
> sandbox, so every session that chose HIC-3 runs at HIC-1 and asks each time. Since 0.6.4, under **Auto
> for safe actions** or **Allow for this session**, ordinary commands from Hermes, Codex, and goose run
> outside this sandbox in your granted folders, after Core reads the command. This page describes the
> sandbox as the agent runtime implements it. See [permissions and autonomy](/core/permissions).

## What the sandbox isolates

These hold for an agent session inside the sandbox on every platform:

- **Writes.** The agent writes only in its session's work folder, a scratch home folder made for the
  session, and its own state folder. For a git worktree, git's per-worktree folder is writable too.
- **Reads.** The agent reads the system, the toolchain folders it was given and its session folders. It
  does not read Citrate's app data (where your vault and node data live) or your credential folders
  (SSH, cloud command-line logins, password managers, browser profiles and the like).
- **Inside the work folder.** The work folder's `.git` and the repository's shared git folder cannot be
  rewritten (so a commit from inside the sandbox fails; Core keeps the session's changes when it
  closes). `.env` files are hidden from the agent (`.env.example` and `.env.sample` stay readable): on
  macOS at any depth, and on Linux and Windows only the ones at the top of the work folder when the
  session starts. A `.env` file in a subfolder is readable there.
- **Network.** The agent has no direct network. Where a session's egress relay is on, the agent reaches a
  fixed list of hosts (package registries, GitHub, the Solidity compiler downloads and `rpc.citrate.ai`)
  through it, on port 443 only, and every connection is recorded. Without the relay the session has no
  network at all.

## Per platform

| | macOS | Linux | Windows |
|---|---|---|---|
| Agent session sandbox | Seatbelt | bubblewrap (needs unprivileged user namespaces) | AppContainer plus a Job Object |
| git inside the sandbox | runs; commits are made by Core when the session closes | runs; commits are made by Core when the session closes | does not run in this version (see below) |
| Commands Hermes runs for you (`shell_run`) | the approval card says whether the command runs sandboxed | the approval card says whether the command runs sandboxed | not sandboxed in this version, and the approval card says so |

If bubblewrap cannot start on a Linux machine, or the Windows sandbox cannot start, the sandbox is reported
unavailable with its reason, and sessions stay at HIC-1.

## Windows in this version: what is not covered

- **No git and no null device inside the sandbox.** A Windows AppContainer without extra capabilities
  cannot open the null device (`NUL`). git opens it every time it starts, and so do many tools that
  discard output. So on Windows, git runs in Citrate Core only, and a tool inside the sandbox that needs
  git or the null device stops with this message:

  > This tool needs git or the null device, which is not available inside the Windows sandbox in this version

  An agent program that is git itself is refused before it starts, and a tool that starts git by name
  gets the message. A tool that fails on the null device in its own words may show its own error; where
  Core recognises that failure, it shows the message above instead.
- **Commands are not sandboxed.** The commands Hermes runs for you on Windows (`shell_run`) are not
  sandboxed in this version. Each approval card shows this.
- **Folders every app may read.** Windows lets any AppContainer read folders whose permissions allow all
  application packages, which includes `Program Files` and the Windows folder. Your own profile and your
  local and roaming app data are not readable.
- **Protections cover what exists when the session starts.** A `.env` file, a `.git` or a protected folder
  that is created inside the work folder during the session takes the work folder's permissions.
- **Changes to permissions.** For the length of a session the sandbox adds permissions for the session on
  its folders and narrows them on the protected files, and puts them back when the session ends.
- **Programs outside the sandbox.** The sandbox limits the agent and everything it starts. It does not
  limit other programs running as you.
- **Where it was measured.** The Windows sandbox's tests run on hosted Windows Server 2022 and 2025
  machines, as an administrator and as a standard user. Windows 11 client editions are not measured yet.

## Status

The sandbox backends are implemented and tested in the agent runtime (`citrate-agent-runtime`,
`agent-shell`). Until Core starts a platform's agent sessions inside its sandbox, a session there that asks
for HIC-3 runs at HIC-1 and says so. For how approvals work at every level, see [Hermes](/core/hermes); for
keys and signing, which no level changes, see [keys and safety](/core/safety).
