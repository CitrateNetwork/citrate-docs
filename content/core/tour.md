---
title: A tour of Citrate Core
codex_slug: /core/tour
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/shell/PlaceView.tsx, src/shell/routes/l1.tsx, src/shell/routes/l6.tsx, src/surfaces/, src/onboarding/SetupBadge.tsx, src/notify/InboxBell.tsx, src/shell/FullAutonomyBanner.tsx, release/flags.json, src/shell/Sidebar.tsx, src/surfaces/OrchardHome.tsx, src/surfaces/orchardHomeData.ts, src/components/OrchardPicture.tsx
surfaces: [CORE-shell, CORE-dashboard, CORE-agent, CORE-groups, CORE-train, CORE-node, CORE-cluster, CORE-storage, CORE-files, CORE-wallet, CORE-models, CORE-commissary, CORE-journal, CORE-connections, CORE-settings, CORE-alf]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
nav_order: 3
---

The sidebar opens **My home**, **Groups**, **Agent**, **Node** and **Marketplace**. Use the shortcuts for **Train together**, **Machines** and **Connections** to go straight to those tabs. The gear opens [Settings](/core/settings).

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

Open [Groups › Chat](/core/groups) for conversations and alerts, **Members** for people and roles, or [Train together](/core/groups#train-together) for training inputs and round progress. ALF members also have an **ALF** tab.

## Agent

Start a conversation in [Chat](/core/agents), follow tasks in **Work**, finish configuration in **Setup** or choose an assistant in **Agents**. A count beside **Agent** shows [decisions waiting for you](/core/approvals).

## Node

Check [sync and peers](/core/run-a-node) in **Status** and connect [computers](/core/fleet-wizard) in **Machines**. **Storage** contains **Files**, **Memory**, **Pins** and **Backup**. Open [`Wallet`](/core/wallet) for your account, staking, activity and identity.

## Marketplace

Browse [Models and Apps](/core/models). Check a model's size, capabilities and license before you download it.

## Settings

Use **Settings › App** or the account menu to turn on **High-control mode**. It adds **Journal** and **Learn** under Agent, **Services**, **Rewards** and **Advanced** under Node, and more detail in **Train together**. Your [agent permissions](/core/permissions) stay the same.
