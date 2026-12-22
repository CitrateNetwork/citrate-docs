---
title: Updates and required updates
codex_slug: /core/updates
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/updater.ts, src/shell/UpdateBanner.tsx, src-tauri/src/update_policy.rs, src-tauri/tauri.conf.json (plugins.updater), docs/UPDATER_E2E.md, docs/releases/v0.6.0.md to v0.6.2; the live update feed (0.6.2)
surfaces: [CORE-updater, CORE-settings]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit). The in-app update is proven end to end on Linux AppImage in the packaged test harness; the Windows update has a CI update-in-place job (#1894, #1933) and is not recorded as proven on a member's installed machine
created: 2026-12-18T00:00:00Z
branch: docs/066-core-features
updated: 2026-12-22T00:00:00Z
author: Larry Klosowski
nav_order: 1.4
---

Citrate Core updates itself from a signed feed, and some updates are required. This page is for members
who want to know when the app checks, what a required update does to the window, what the app checks
before it installs anything, and what to do when an update does not finish.

## What it is

The app reads one update feed, `latest.json`, from Citrate's download mirror. The feed lists the newest
version, its notes, and one entry per platform: macOS on Apple Silicon, Linux AppImage and `.deb` on
x86-64 and ARM64, and Windows x64. The app checks when it opens and every 6 hours while it is open.

Every platform entry carries two signatures over the version, the platform, and the file's SHA-512: a
classical Ed25519 signature and an ML-DSA-65 signature. Since 0.6.0 the app refuses an update that does
not carry both, and both keys are pinned in the app. The bytes Core verifies are the bytes it installs.

## How an update works

1. **Available.** A banner says **Update available**, with the first lines of the notes. You choose
   when to download it, or **Dismiss**.
2. **Downloading.** A bar shows the real bytes received.
3. **Ready.** The banner says **Update ready to install**. Choose restart when it suits you, or
   **Later**.
4. **Installing.** On restart, Core first stops every service it runs (the node, the local model, the
   agent, and the rest) and waits until each has stopped. Only then does it install the update and
   reopen. If the services cannot all be stopped, nothing is installed and the banner says why.

The app never restarts on its own. Even for a required update, the restart is your click.

> **Screenshot pending.** Slot for the update banner (`/core/updates-banner.png`) and the required
> update screen (`/core/updates-required.png`). The SHOTS lane lists finished images in its report.

## Required updates

A release can be marked required, also called forced. Every release from Citrate Core 0.6.0 to 0.6.6
was required. Two things mark one:

- The notes begin with `[critical]`. The banner says **Critical update available** and the app starts
  the download by itself. You can still dismiss the banner, and the restart waits for you.
- The feed carries a signed update policy that sets a minimum version, for example 0.6.6. Core verifies
  the policy against the pinned updater key and keeps the highest verified minimum. An unsigned or
  wrongly signed policy changes nothing, so a tampered feed cannot lock you out.

Below the minimum, the app shows only **Update required: Citrate Core 0.6.6 or later**, with the line
"This version can no longer be used." Nothing behind it can be used, and app shortcuts are off. The
screen cannot be dismissed. It says the update is downloading, or that it is downloaded and ready to
restart. Your keys, account, and data stay on the device and are kept by the update. If the app cannot
reach the feed, it says so and looks again every 5 minutes. The screen also offers **Download manually**,
the support address, and **Quit Citrate Core**.

A required update usually means the network or an identity service changed in a way an older app cannot
follow. 0.6.0, for example, moved to a new network genesis that earlier versions cannot connect to.

## Per platform

| Platform | How the update installs |
|---|---|
| macOS | replaces the app in **Applications** and reopens it |
| Linux AppImage | replaces the AppImage file and reopens it |
| Linux `.deb` | installs the new package through `pkexec`, which asks for your password |
| Windows | runs the new installer for your account. In the feed since 0.6.1; covered by a CI update-in-place job, not recorded as proven on a member's installed machine. Since 0.6.4 an update no longer stalls while a local model is loaded |

## Design rationale

Updates are where a single mistake could reach every member at once, so the path is built to fail
closed. Two independent signatures mean a weakness in one scheme is not enough to ship a bad update. The
minimum version is itself signed, so the switch that blocks old versions cannot be pulled by anyone
without the updater key. The restart stays a member's click because a node, an agent, and an approval may
be mid-flight, and Core drains them first.

## Failure modes

- **The download fails.** The banner says **Update failed** with the reason. Check your connection and
  try again; nothing was installed.
- **The install times out or the reopen fails.** The update may already be in place. The banner asks you
  to quit and reopen Citrate Core to finish it.
- **The app runs from a mounted disk image on macOS.** An update cannot replace it. Copy the app to
  **Applications** and open it from there.
- **Windows does not finish an update.** Download the current installer from the download page and run
  it; your data folder is kept.
- **A signature does not verify.** The update is refused and nothing is installed. Report it; do not
  install a build from anywhere else.

## Source and verification

Updater flow: citrate-core `src/shell/updater.ts` (check every 6 hours, critical and required updates
download by themselves, restart always a click, sidecars drained before install). Required update screen:
`src/shell/UpdateBanner.tsx`. Policy verification: `src-tauri/src/update_policy.rs`. Dual signatures:
`src-tauri/src/lanes/l9/update_pq_sig.rs` and `update_gate.rs`, and the feed file. Packaged proof: `docs/UPDATER_E2E.md` (Linux AppImage in a sealed test
harness). Status: **Implemented**, pre-audit.
