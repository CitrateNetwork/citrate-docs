---
title: Install Citrate Core on macOS, Linux, or Windows
codex_slug: /core/install
tier: public
org_scope: ~
source_kind: authored
source: citrate-core docs/releases/v0.6.2.md to v0.6.6.md, docs/RELEASE_LINUX.md, docs/RELEASE_WINDOWS.md, src-tauri/tauri.conf.json; the signed update feed (downloads/updater/latest.json, 0.6.6); citrate-landing src/lib/download.ts
surfaces: [CORE-install]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit). Citrate Core 0.6.6 is the current release (published 2026-12-22)
created: 2026-12-18T00:00:00Z
branch: docs/066-core-features
updated: 2026-12-22T00:00:00Z
author: Larry Klosowski
nav_order: 1.2
---

This page installs Citrate Core 0.6.6 on your computer. It is for anyone setting up the app for the
first time, on a Mac, a Linux desktop, or a Windows PC. If you already have Citrate Core, you do not
need this page: the app updates itself, see [updates](/core/updates).

## What you need

Citrate Core is one desktop app that runs a full Citrate Network node, a local model, and your agent on
your own hardware. It is alpha software on the testnet, chain id 40204, where on-chain data can be reset
before mainnet.

| Platform | Build | Notes |
|---|---|---|
| macOS | Apple Silicon (M1 or later), `.dmg` | No Intel build in this release |
| Linux x86-64 | AppImage or `.deb` | Built on Ubuntu 22.04 (glibc 2.35); needs glibc 2.35 or later |
| Linux ARM64 | AppImage or `.deb` | Needs glibc 2.39 or later (Ubuntu 24.04 or later, Debian 13 or later), for example a DGX Spark |
| Windows | x64 installer, `.exe` | Windows 11, or Windows 10 version 1803 or later. Not for Windows 10 on ARM; Windows 11 on ARM is untested |

The installer is a download of roughly 540 to 880 MB depending on the platform (measured on 0.6.2: Windows
about 540 MB, macOS about 790 MB, Linux 820 to 880 MB). On first run the app
fetches a local model of about 4.6 GB from Citrate's own mirror, so plan for a few gigabytes more of
free disk, and more as the ledger grows. A first sync of the node takes several hours.

Downloads come from [citrate.ai/download](https://www.citrate.ai/download). Access is by invitation
during the cohort: an invited member receives a personal download link by email.

## macOS

1. Download `Citrate-Core-macos-arm64.dmg`.
2. Open the disk image and drag **Citrate Core** to **Applications**.
3. Eject the disk image, then open Citrate Core from **Applications**. Do not run the app from inside
   the mounted disk image; an update cannot replace an app that runs from there.

The macOS app is signed with Citrate's Developer ID and notarized by Apple, with the notarization ticket
stapled to the app and the disk image, so Gatekeeper opens it without a warning.

> **Screenshot pending.** Slot for the macOS first launch (`/core/install-macos-first-launch.png`). The
> SHOTS lane lists finished images in its report; this slot stays text until one is ready.

## Linux

Pick the build for your processor. Run `uname -m` in a terminal: `x86_64` means the x86-64 build,
`aarch64` means the ARM64 build. A browser often reports x86-64 even on an ARM64 machine, so check
before you download.

**AppImage** (any distribution with a recent enough glibc):

1. Download `Citrate-Core-linux-x86_64.AppImage` or the ARM64 AppImage.
2. Allow it to run: right-click it, **Properties**, **Allow executing file as program**, or run
   `chmod +x` on the file.
3. Open it.

**.deb** (Debian, Ubuntu, and DGX OS):

1. Download the `.deb` for your processor.
2. Install it with your package manager, for example `sudo apt install ./<file>.deb`. The package
   depends on `libayatana-appindicator3-1` for the tray icon; apt installs it for you.
3. Open **Citrate Core** from your applications menu.

Citrate Core keeps its keys in your desktop keyring. Your desktop needs a running Secret Service keyring,
such as GNOME Keyring or KWallet. Without one the app cannot seal your keys.

Since 0.6.2, Codex starts in the AppImage. In 0.6.1 it crashed at start in the AppImage; the `.deb` and
macOS builds were not affected.

## Windows

1. Download `Citrate-Core-windows-x86_64-setup.exe`. If your browser says it is not commonly
   downloaded, choose **Keep**.
2. Open it. Windows shows **Windows protected your PC** because this early build is not code signed
   yet. Choose **More info**, check that the file name is `Citrate-Core-windows-x86_64-setup.exe`,
   then **Run anyway**.
3. The installer installs for your account only and asks for no administrator password. If WebView2 is
   missing it downloads it, so stay online.
4. On first open, Windows Defender Firewall may ask twice: for `citrate.exe` (the node) and `ipfs.exe`
   (file sharing). Allow them on private networks. If you cannot, choose **Cancel**: the app still
   connects out and syncs.

The program lives in `%LOCALAPPDATA%\Citrate Core` and your data in `%APPDATA%\ai.citrate.core`.
Uninstalling keeps your data.

What the Windows build does not have in this release:

- The coding agents, Codex and goose, are not in the Windows build. Hermes is.
- The installer is not code signed, as above.
- Setup does not grant the `Citrate Workspace` folder by itself, so Auto for safe actions needs a folder
  granted for writing first (Settings › Agent › 2 · Details › Terminal & folders).
- Web search needs your own SearXNG for now; Core sets it up by itself only on macOS and Linux.

What works on Windows since 0.6.3 and 0.6.4: local AI models load and answer (the 0.6.2 local model server
closed while loading), Core no longer opens console windows, and updating while a local model is loaded no
longer stalls the installer.

The update feed lists a Windows entry since 0.6.1, so the app offers updates on Windows. citrate-core's
continuous integration has a Windows update-in-place job (#1894, #1933); a member's installed update from
one version to the next is not recorded here as proven. If an update does not complete, download the current
installer and run it; your data folder is kept.

## After you install

Open the app and follow [getting started](/core/getting-started). It signs you in, creates your keys on
the device, and starts your node. Back up your recovery phrase when the app offers it; no one can restore
it for you.

## Failure modes

- **The wrong Linux build.** An x86-64 build will not start on ARM64, and the reverse. Check
  `uname -m` and download again.
- **An ARM64 Linux system with an older glibc.** The ARM64 build needs glibc 2.39. On Ubuntu 22.04 it
  will not start; use Ubuntu 24.04 or later.
- **No keyring on Linux.** Without a Secret Service keyring the app refuses to store keys rather than
  writing them in the clear. Start GNOME Keyring or KWallet, then open the app again.
- **A blank window on Linux.** See [troubleshooting](/core/troubleshooting).

## Source and verification

Platform list: the 0.6.6 signed update feed carries `darwin-aarch64`, `linux-x86_64`,
`linux-x86_64-deb`, `linux-aarch64`, `linux-aarch64-deb`, and `windows-x86_64`. Linux glibc floors:
citrate-core `docs/RELEASE_LINUX.md`. Windows install steps: the owner-approved text on the download
page. Checked against citrate-core `3ec260d9` (0.6.6). Status: **Implemented**, pre-audit. The Windows update
path is implemented and covered by a CI job, not recorded as proven on a member's installed machine.
