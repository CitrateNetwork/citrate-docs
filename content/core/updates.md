---
title: Update Citrate Core
codex_slug: /core/updates
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/updater.ts, src/shell/UpdateBanner.tsx, src-tauri/src/update_policy.rs, src-tauri/tauri.conf.json, docs/UPDATER_E2E.md, docs/releases/v0.6.9.md
surfaces: [CORE-updater, CORE-settings]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.10 alpha
created: 2026-12-18T00:00:00Z
branch: codex/core-069-guides
updated: 2026-12-27T00:00:00Z
author: Larry Klosowski
nav_order: 1.4
---

Citrate Core 0.6.10 is a required alpha update for all members. Update from 0.6.9 in the app to keep your account, keys, node configuration, and data directories. See [what changed in Orchard 0.6.10](/core/releases#orchard-0610).

## Install the update

1. Leave Core open and connected to the internet. The required update downloads automatically.
2. Save your work. When the download is ready, choose **Restart now**.
3. Let Core stop the node, model and agent before it installs the update. On macOS and Linux, the node can take up to 30 seconds to shut down. Leave the app open during this step.
4. When Core reopens, confirm **v0.6.10** in the expanded sidebar. Then choose **Dashboard › Open node status** to [check sync progress](/core/run-a-node#check-sync). Opening an existing chain can take several minutes. Leave Core running.

| Platform | What to expect |
|---|---|
| macOS | Core replaces the copy in **Applications**. If you launched it from the disk image, [copy it to Applications](/core/install#macos) first. |
| Linux AppImage | Core replaces the AppImage file. The folder must be writable. |
| Linux `.deb` | The package installer requests administrator approval through `pkexec`. |
| Windows | The installer updates the app for your Windows account. For a manual download, [check the SHA-256](/core/install#windows) before opening the unsigned installer. |

## Required updates

Core checks for updates on startup and every six hours. When a signed policy sets a minimum higher than your version, **Update required** replaces the workspace until you install the update. You choose when to restart.

If the download stalls, check your connection and select **Check for the update**. Core retries every five minutes while the update is required. For a manual update, quit Core and use the link under **Download manually**. Follow the [installation steps](/core/install) for your computer. Keep your existing data directory in place.

## Optional updates

Choose **Download & install** to start an optional update, **Dismiss** to close the notice, or **Later** to postpone a restart after the download finishes.

## If verification fails

Core checks two signatures, Ed25519 and ML-DSA-65, against the version, platform and file digest. If a signature fails, stop and retry from the official download page. If the problem persists, [report the error](/core/troubleshooting) with your platform and version.
