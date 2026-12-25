---
title: Troubleshooting Citrate Core
codex_slug: /core/troubleshooting
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/node.rs, src/shell/UpdateBanner.tsx, src/wallet/pqCall.ts, src/identity/StarkMembershipCard.tsx, docs/RELEASE_LINUX.md, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/releases/v0.6.9.md, src-tauri/src/lanes/l0/member_token_auto.rs, src-tauri/src/lanes/l0/node_enroll.rs, src/fl/TrainingFlow.tsx
surfaces: [CORE-node, CORE-settings, CORE-agent, CORE-identity]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-25T00:00:00Z
branch: codex/core-069-guides
author: Citrate team
nav_order: 7
---

Start with the message on screen. Keep your app data and system keychain in place while troubleshooting. [Back up your keys](/core/safety) before changing devices or removing data.

## Install and start

| Symptom | What to check |
|---|---|
| The macOS update cannot replace the app | Quit Core. Drag the app to **Applications**, eject the disk image and reopen it from **Applications**. |
| The Linux AppImage will not open | Check the executable permission, processor architecture and glibc version against the [Linux requirements](/core/install#linux). |
| The Linux window opens blank | Try launching the app with `WEBKIT_DISABLE_DMABUF_RENDERER=1` in the environment. |
| Linux cannot store keys | Start and unlock a Secret Service keyring such as GNOME Keyring or KWallet. |
| Windows cannot verify the publisher | The installer is unsigned. [Check its SHA-256](/core/install#windows) before opening it. Stop if the official checksum is unavailable or different. |

## Updates

If **Update required** covers the workspace, let the download finish and choose **Restart now**. If Core cannot find the update, check your connection and choose **Check for the update**. For a manual install, follow the [platform instructions](/core/updates). Keep the existing profile.

## Sign-in and membership

- **The browser finished but Core is waiting.** Keep the desktop app open during [sign-in](/core/getting-started#sign-in). Return to Core and choose **Continue**.
- **Sign-out could not clear saved information.** Treat the device as still holding local information. When the service is reachable, sign in and sign out again. Check for any [exported profile files](/core/tour#share-a-page) separately.
- **The member token is pending.** Open **Membership** and choose **Check pending mint**. Wait for the result before trying again. Follow the [message beside the waiting step](/core/membership#if-setup-pauses).
- **Send or Receive is unavailable.** Wait for your [member account](/core/wallet) to appear on the network. If an earlier transfer is pending, choose **Check again** before attempting another.

## Node and training

- **No height after a restart.** Opening the stored chain can take several minutes. Leave Core running and check **Dashboard** for a height.
- **No peers.** A dash means the count is unavailable. If the count stays at zero for a few minutes, use **Machines › Check the firewall**. Check outbound access to `30303`.
- **High memory use.** Check whether block height is advancing in **Node › Status**. First sync can take hours. If memory keeps growing after sync, record the time, height and peer count for support.
- **Enrolled but no recent block.** Open [Node › Status › This node](/core/run-a-node#check-production). Check **Production mode**, then look at the range in **Recent blocks**. A follower can sync without proposing blocks.
- **Production paused.** Read **Last production check** in **Node › Status** and check the [production requirements](/core/run-a-node#when-production-pauses). The first retry comes after ten minutes. Leave the node running.
- **The coordinator is unreachable.** Choose **Read again** in [Train together](/core/groups#train-together). Check **Group connections** and **Node status** separately. A working node does not establish that a coordinator replied.

## Agents

- **A task is waiting.** Open the bell and select **Waiting on you**. Review the [request](/core/approvals) in the session that made it.
- **A model download is waiting.** Look for an approval at the top of [Marketplace › Models](/core/models).
- **Auto for safe actions does nothing on Windows.** Grant a writable folder in **Settings › Agent › 2 · Details › Terminal & folders**.
- **The agent cannot read a service.** Check the [connection status and read switch](/core/agents#connections).
- **The signing request is unclear.** Decline it. Confirm the action, destination and amount before trying again.

## Get help

For a reproducible app problem, include your Core version, operating system, steps and the exact error. Remove tokens, personal data and keys from [logs](/core/run-a-node#find-data-and-logs) or screenshots. Use [Core issues](https://github.com/CitrateNetwork/citrate-core/issues) for general bugs and the [private reporting process](/security/posture) for security concerns.
