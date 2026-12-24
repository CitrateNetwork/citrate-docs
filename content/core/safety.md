---
title: Protect your keys and account
codex_slug: /core/safety
tier: public
org_scope: ~
source_kind: authored
source: citrate-core/src-tauri/src/ceremony.rs, src-tauri/src/wallet.rs, CLAUDE.md, src-tauri/src/node.rs, src/wallet/GuardiansCard.tsx, src/surfaces/OrchardHome.tsx, docs/releases/v0.6.8.md
surfaces: [CORE-settings, CORE-node]
audited_against_sha: 61de002a
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-09-07T00:00:00Z
author: Citrate team
nav_order: 5
---

Before replacing a computer, resetting a keychain or removing app data, check which keys you need. Core uses separate keys for your account, your member account and your node.

## What to protect

| Item | How to protect it |
|---|---|
| Account recovery phrase | Keep an offline copy in a place only you control. Never paste it into an agent, chat, website or support request. |
| Member account key | Keep this device's operating system keychain intact. A recovery phrase alone cannot restore the ML-DSA-65 key created with your [member token](/core/membership). |
| Node producer key | Back up `proposer.key` with the other key files from your [node data folder](/core/run-a-node#find-data-and-logs). Protect the backup from anyone who can use the machine. |

You can name [recovery guardians](/core/recovery-guardians) under **Node › `Wallet` › Identity**. Core 0.6.8 cannot initiate a recovery from a replacement device. Keep access to the original keychain.

## Review a signature

Read the action, network, sending account, destination and amount. If anything is unexpected or the request shows raw data you cannot interpret, decline it. If the account is locked, unlock it before starting a new request. See [Approvals](/core/approvals) for the difference between tool permissions and signing.

## Keep local information private

- **My home** stores an unencrypted draft for each account on this device. Core tries to remove the draft at sign-out. A storage failure can leave a copy behind. Avoid sensitive material on shared computers.
- Review [profile exports](/core/tour#share-a-page) before sharing. Downloaded files stay on disk after sign-out.
- Anyone with a [group file link](/core/groups#share-a-file) can read a file shared directly from disk.
- Keep node RPC on loopback. Do not forward `8545` or `8546` to the internet.

Install [updates](/core/updates) through Core or use the [official download page](https://www.citrate.ai/download). Keep the node binary bundled with the app so the versions stay compatible.
