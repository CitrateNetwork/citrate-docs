---
title: Citrate Core release notes
codex_slug: /core/releases
tier: public
org_scope: ~
source_kind: authored
source: citrate-core docs/releases/v0.6.0.md through docs/releases/v0.6.9.md
surfaces: [CORE-releases]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-12-18T00:00:00Z
branch: codex/core-069-guides
updated: 2026-12-25T00:00:00Z
author: Larry Klosowski
nav_order: 1.6
---

## Orchard 0.6.9

**Required alpha update for all members.** [Update from 0.6.8](/core/updates) in Citrate Core.

- **Groups.** Expand [Your groups](/core/groups#run-a-conversation) to find a conversation. Open a mention to go straight to the group. In **Members**, give a group a name only you see on this device.
- **Hermes.** [Review a reply privately](/core/groups#ask-hermes-in-a-group) before you share it. Everyone in the group can read your question.
- **Membership.** Open [Membership setup](/core/membership#get-your-member-token) to check your member token, enrollment, and node bond. If a mint is pending, choose **Check pending mint** before trying again.
- **Node.** Choose **Dashboard › Open node status**. [Production mode and Recent blocks](/core/run-a-node#check-production) show what your node is set to do and which blocks the network has seen.
- **Windows.** [Verify the SHA-256 checksum](/core/install#windows) before opening the unsigned installer. Stop if the checksum is missing or differs.

## Orchard 0.6.8

**Required alpha update for all members.** [Update directly from 0.6.6](/core/updates) using your existing account and node configuration.

### Node reliability

Core gives the node time to start before checking whether it has caught up. This fixes a restart loop on nodes set up to produce blocks. If Core pauses production, it waits ten minutes before the first retry. On macOS and Linux, allow up to 30 seconds for a clean shutdown. Check [Node › Status](/core/run-a-node) for progress.

### Your workspace

- [Sign in and choose a control level](/core/getting-started) from the welcome screen.
- Open groups, training, machines and connections directly from the [sidebar](/core/tour). Collapse side panels to give a conversation or file more space.
- Choose from six portraits, twelve fruit avatars and six landscape covers. Add a bio, links, a Top 8 and timeline entries to [My home](/core/tour#my-home).
- Check [training inputs, coordinator reports and node connectivity](/core/groups#train-together) separately. Inspect the [machines in your group](/core/fleet-wizard) from the training overview.

**My home** saves an unencrypted draft on this device. Core tries to clear it at sign-out. Save a copy first and avoid sensitive content on shared devices. Review the fields before exporting. Anyone with the downloaded page can read it.

### Windows

[Verify the SHA-256](/core/install#windows) before opening the unsigned Windows installer. For the 0.6.8 installer, use the [0.6.8 checksum](https://www.citrate.ai/checksums/citrate-core-0.6.8-windows-x64.txt). Stop if the matching checksum is missing or differs. To use **Auto for safe actions**, grant a folder for writing under **Settings › Agent › 2 · Details › Terminal & folders**.

## Earlier 0.6 releases

| Version | Date | Highlights |
|---|---|---|
| 0.6.6 | Dec 22, 2026 | [Membership badge](/core/membership), automatic node key creation, live bond readings and [model download approvals](/core/models). |
| 0.6.5 | Dec 21, 2026 | Faster membership confirmation and automatic retries while the network catches up. |
| 0.6.4 | Dec 21, 2026 | Guided enrollment, [recovery guardians](/core/recovery-guardians), workspace permissions and simpler chat controls. |
| 0.6.3 | Dec 18, 2026 | [Approvals](/core/approvals) that wait for a decision, agent profiles and local model support on Windows. |
| 0.6.2 | Dec 16, 2026 | Membership registration, improved session renewal and Codex startup in the Linux AppImage. |
| 0.6.1 | Dec 14, 2026 | Agent action reviews, node and cluster webhooks, Linux keyring support and Windows updates. |
| 0.6.0 | Dec 13, 2026 | New testnet genesis on chain ID `40204`, dual signatures for updates and sign-in, and [agent control levels](/core/permissions). |
