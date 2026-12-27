---
title: Install Citrate Core on macOS, Linux, or Windows
codex_slug: /core/install
tier: public
org_scope: ~
source_kind: authored
source: citrate-core docs/releases/v0.6.9.md, docs/RELEASE_LINUX.md, docs/RELEASE_WINDOWS.md, src-tauri/tauri.conf.json
surfaces: [CORE-install]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.10 alpha
created: 2026-12-18T00:00:00Z
branch: codex/almanac-canonical-dec26
updated: 2026-12-27T00:00:00Z
author: Larry Klosowski
nav_order: 1.2
---

Open the [Core download page](https://www.citrate.ai/download) to request access. If you have a personal invitation, use the download link in your email. If Core is already installed, follow [Update Citrate Core](/core/updates).

## What you need

| Computer | Download | Requirements |
|---|---|---|
| Mac | `.dmg` | Apple Silicon (M1 or later) |
| Linux x86-64 | AppImage or `.deb` | glibc 2.35 or later, such as Ubuntu 22.04 |
| Linux ARM64 | AppImage or `.deb` | glibc 2.39 or later, such as Ubuntu 24.04 |
| Windows x64 | `.exe` | Windows 11 or Windows 10 version 1803 or later |

Leave room for the node's growing ledger. If you choose the local model during setup, allow about 4.6 GB more. Your first sync can take several hours.

## macOS

1. Open `Citrate-Core-macos-arm64.dmg`.
2. Drag **Citrate Core** to **Applications** and wait for the copy to finish.
3. Eject the disk image. Open **Citrate Core** from **Applications** so the updater can replace it when needed.

## Linux

Run `uname -m` to check the processor. Choose `x86_64` for x86-64 or `aarch64` for ARM64. Run `ldd --version` to check glibc. Core uses your desktop's Secret Service keyring, such as GNOME Keyring or KWallet. Make sure the keyring is running and unlocked.

In a terminal, open the folder that contains the download. The examples below use `x86_64`. On ARM64, substitute `aarch64`.

### AppImage

Give the file permission to run, then open it.

```sh
chmod +x ./Citrate-Core-linux-x86_64.AppImage
./Citrate-Core-linux-x86_64.AppImage
```

### Debian or Ubuntu package

Install the package and its dependencies, then open **Citrate Core** from the applications menu.

```sh
sudo apt install ./Citrate-Core-linux-x86_64.deb
```

## Windows

The Windows installer is unsigned. **Verify the file before opening it.**

1. Download `Citrate-Core-windows-x86_64-setup.exe`. For Core 0.6.10, use the signed release’s Windows x64 SHA-256 below. For another release, use its matching checksum.
2. Open PowerShell in the folder containing the installer and run the command below.
3. Compare the entire **Hash** value to the SHA-256 for that release's Windows installer. **Stop if the values differ or the matching checksum is unavailable.**

```powershell
Get-FileHash -Algorithm SHA256 .\Citrate-Core-windows-x86_64-setup.exe
```

Core 0.6.10 Windows x64 SHA-256

`ec96cbaf508c4276899caa245c57ddc14190218ba69e2c48f27c0d5eaa00ddb3`

After the checksum matches, open the installer. It installs for your Windows account. Stay online so it can download WebView2 if needed.

Windows Firewall may ask about `citrate.exe` for the node and `ipfs.exe` for file sharing. Allow incoming connections only on private networks you trust. If you decline, the node can still make outgoing connections and sync.

## After you install

Open Core and [sign in with your Citrate identity](/core/getting-started). You can choose an agent and join a group while the node syncs.
