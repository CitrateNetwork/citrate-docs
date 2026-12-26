---
title: A tour of Citrate Core
codex_slug: /core/tour
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/PlaceView.tsx, src/shell/routes/l1.tsx, src/shell/routes/l6.tsx, src/surfaces/, src/onboarding/SetupBadge.tsx, src/notify/InboxBell.tsx, src/shell/FullAutonomyBanner.tsx, release/flags.json, src/shell/Sidebar.tsx, src/surfaces/OrchardHome.tsx, src/surfaces/orchardHomeData.ts, src/components/OrchardPicture.tsx, src/shell/slices/storage.ts, src/shell/slices/cluster.ts, src-tauri/src/storage.rs, src-tauri/src/storage_backup.rs, src-tauri/src/lanes/l9/ipfs_seal.rs
surfaces: [CORE-shell, CORE-dashboard, CORE-agent, CORE-groups, CORE-train, CORE-node, CORE-cluster, CORE-storage, CORE-files, CORE-wallet, CORE-models, CORE-commissary, CORE-journal, CORE-connections, CORE-settings, CORE-alf]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-26T00:00:00Z
branch: codex/almanac-canonical-dec26
author: Citrate team
nav_order: 3
---

The sidebar opens **Dashboard**, **My home**, **Groups**, **Agent**, **Node**, and **Marketplace**. Use [Dashboard](/core/run-a-node#check-sync) to check block height, sync progress, and direct peers. Use the shortcuts for **Train together**, **Machines** and **Connections** to go straight to those tabs. The gear opens [Settings](/core/settings).

Choose **Collapse the sidebar** to make room for your work. Use **Expand the sidebar** to bring it back.

| Toggle | macOS | Windows and Linux |
|---|---|---|
| Sidebar | `⌘ B` | `Ctrl B` |
| Agent chat panel | `⌥ ⌘ B` | `Ctrl Alt B` |

## My home

**My home** holds a local draft for your signed-in account. Core stores it unencrypted on this device and tries to clear it at sign-out. A storage error can leave a copy behind. Keep sensitive material off shared computers and save a separate copy of anything you want to keep.

### Set up your profile

1. Choose **Edit profile**. Enter a **Page name** (up to 48 characters) and a **Bio** (up to 280).
2. Choose a landscape cover. Select **Change my account picture** to pick a portrait or use an image from your device.
3. Select **+ Add link** for each site you want to include. Add a title and public `https://` address for each of up to eight links. Omit credentials, query strings and fragments.
4. Choose **Save profile**.

For a custom picture, choose a PNG, JPEG or WebP file up to 1 MB and 4,096 pixels on each side. Core makes a square copy for this device. **Restore original** removes the local override. You can also choose a fruit picture for an agent in **Agent › Agents** and set local pictures for group members.

### Pin your Top 8

Choose **Find people** or **Manage Top 8**. Under **Shared groups**, filter by handle, address or group. Select **Pin** beside a group member, use the arrows to change the order or choose **Unpin**. Pins stay on this device and nobody gets a notification.

To look up someone outside your groups, open **Find by handle**. Choose **X** or **Discord**, enter a published handle and select **Search directory**. The directory includes only handles people chose to list. **Copy handle** saves the result to your clipboard. To add that person to your Top 8, first [join a group together](/core/groups).

### Write a timeline entry

In **My timeline**, write up to 600 characters. To include a picture, choose **+ Add image** and add an **Image description** of up to 140 characters. Choose **Save entry**. Your draft can hold 24 entries and four images in total.

### Share a page

1. Choose **Export public page**. Select the name, bio, links and timeline entries you want to share. Include images separately.
2. Choose **Review selected items** and check the preview. Use **Change selection** to remove anything private.
3. Choose **Download HTML** to save `orchard-page.html`. Open it in a browser before sending it to anyone.

The download creates a file on your computer. It leaves out your Top 8 and account picture. Anyone who gets the file can read and copy it. Editing your draft or signing out has no effect on copies you have already shared.

## Groups

Open [Groups › Chat](/core/groups#run-a-conversation) and expand **Your groups** to search or switch conversations. Choose **Members** for people, roles, and local group labels, or [Train together](/core/groups#train-together) for training inputs and round progress. ALF members also have an **ALF** tab.

## Agent

Start a conversation in [Chat](/core/agents), follow tasks in **Work**, finish configuration in **Setup** or choose an assistant in **Agents**. A count beside **Agent** shows [decisions waiting for you](/core/approvals).

## Node

Check [sync and peers](/core/run-a-node) in **Status** and [pair computers](/core/fleet-wizard) in **Machines**. Open [`Wallet`](/core/wallet) for your account, staking, activity and identity.

### Storage

Open **Node › Storage › Files**. Start with a file you can share publicly. Drag it into **Drop files here** or choose **Browse**. Core adds the file to the local IPFS store and gives the stored copy a content identifier (CID).

![The Files tab on macOS shows the drop area, Browse button and IPFS privacy notice.](/images/core/0.6.8/storage-files.webp)

*Core 0.6.8.*

IPFS is a public network. Anyone with the CID may be able to fetch the stored bytes. Core normally encrypts Files imports with a key on this device. [Sharing from disk in group chat](/core/groups#share-a-file) creates a readable copy for anyone with its link.

- **Files** lists the CID and size. Choose **Retrieve** to save a copy. If the file store is unreachable, choose **Retry connection** or **Start file store**.
- **Pins** shows which files your node keeps locally. A local pin uses space on this computer and carries no fee. Removing a pin leaves other people's copies in place.
- **Memory** maps saved information. Enter a term under **Search the graph**, press Enter and select a result to inspect it.

### Back up files and memory

1. Open **Node › Storage › Backup**. Select **Files** for the objects pinned on this node, **Memory** for your memory graph, or both.
2. Enter a passphrase of at least 12 characters twice. Keep it somewhere safe. Core cannot recover it.
3. Choose **Export encrypted to a folder** and pick the destination. Check the export summary for skipped items.

![Backup has separate Files and Memory checkboxes, two passphrase fields and restore options.](/images/core/0.6.8/storage-backup.webp)

*Core 0.6.8.*

To check a backup, select **Choose an encrypted backup**, enter its passphrase and select **Open and check**. Review the file count and size before selecting the parts to restore. Restoring memory keeps the previous store alongside the restored one.

Keep your [account and node keys](/core/safety) separately. Files encrypted for this computer still need its device key after a restore.

## Marketplace

Browse [Models and Apps](/core/models). Check a model's size, capabilities and license before you download it.

## Settings

Use **Settings › App** or the account menu to turn on **High-control mode**. It adds **Journal** and **Learn** under Agent, **Services**, **Rewards** and **Advanced** under Node, and more detail in **Train together**. Your [agent permissions](/core/permissions) stay the same.
