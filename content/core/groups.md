---
title: Groups, members, and training together
codex_slug: /core/groups
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/surfaces/groups/GroupChat.tsx, src/surfaces/groups/GroupMembers.tsx, src/surfaces/groups/GroupSheets.tsx, src/surfaces/groups/groupPins.ts, src/surfaces/groups/memberRoles.ts, src/surfaces/groups/groupAlerts.ts, src-tauri/src/invites.rs, src-tauri/src/lanes/l4/groups_history.rs, src/fl/RoundsRoute.tsx, src/fl/Matches.tsx, src/fl/joinAvailability.ts, src/fl/WorkSettings.tsx
surfaces: [CORE-groups, CORE-train]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6. Group chat, members, and invites are wired; joining or opening a training round from the app is not available in 0.6.6
created: 2026-12-22T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.5
---

The **Groups** place is where you talk with other members, manage who is in a group, and see training rounds
on the network. This page is for members who run or join a group, and for anyone wondering what **Train
together** does in Citrate Core 0.6.6.

## What it is

Groups has four tabs: **Chat** (with **Groups** and **Alerts**), **Members**, **Train together**, and **ALF**
(shown to members of ALF only). A group's history is sealed on this device, and a group can share files
through its cluster of member nodes.

![Groups › Chat: your groups, the conversation, and the group's side panel.](/core/app-groups.png)

## How to use it

**Chat.**

1. Choose **Create a group**, **Join with an invite**, or **Search groups**. A group is Working, Circle, or
   Direct.
2. Write in the composer. Mention @Hermes to ask your agent in the group.
3. To share a file, choose **File**. The group's cluster co-pins it, so you join the group's cluster first
   (**Join the cluster**). You can pick a file from disk or one of your node's files.
4. Owners and admins can pin up to 3 messages. When all three are used, Core asks which pin to replace.
5. The side panel shows your role, the members, the group's cluster, and rounds.

**Alerts** lists what needs you: round drafts waiting for review, Hermes answers to your messages, and invite
requests. Alerts never carry an approve button; each points to the screen where you act.

![Groups › Chat › Alerts: what needs you; alerts never carry an approve button.](/core/app-comms.png)

**Members.**

- Roles are owner, admin, member, and read-only. Read-only members cannot post or share files.
- Owners and admins can **Make admin**, **Make member**, set **Read-only**, or **Offboard**. Only the owner
  changes an admin. Offboarding cannot be undone.
- Owners and admins create invites. An invite is single use, joins as a member, and expires after 14 days.
  Joining sends a request the inviter approves.

## Train together

**Train together** lists the training rounds on this network, the public Citrate round first, with **Read
again**. Below it, **Matches** shows rounds that fit your terms.

- **Joining a round from the app is not available in 0.6.6.** On the current network the card button reads
  **Available in the next update**, and opening a round from the app is not available either: the build does
  not yet send round joins from your member account. On a network without the `WorkMarket` contract, Matches
  says rounds open after it is deployed, and offers **Check an adapter file**, **Ask Hermes**, and
  **Advanced**.
- With **High-control mode** on, the round sub-tabs appear: **Live round**, **Open a round**, **Datasets**,
  **Adapters**, and **Payouts**.
- **Settings › Work** holds your terms for training work (hours, mains power only, weekdays only, and which
  data classes a round may read), per-round consent with **Withdraw**, an optional HIC-2 envelope (off by
  default) that limits joins per week and machine hours per round, and **This computer**, which sets up this
  computer for training. Terms are sealed on this device. Raising authority always shows a confirm card;
  lowering it applies at once.

![Groups › Train together: rounds on this network and matches.](/core/app-train.png)

## Design rationale

Groups keep their history on members' devices rather than on a server, so leaving or signing out removes it.
Alerts carry no approve button so that nothing in a group can be approved from a glance. Training stays
listed but not joinable from the app until the member account path for joining is in the build, so the
screen never offers a join that cannot complete.

## Failure modes

- **"You're not in this group's cluster yet."** Join the cluster before sharing a file.
- **"Only owners and admins can invite."** Ask an owner or admin for an invite.
- **An invite does not work.** It is single use and expires after 14 days; ask for a new one.
- **Join is greyed out on a round.** Expected in 0.6.6.
- **Signing out.** Core removes every group's history and key from this device. If removal fails, it finishes
  at the next start.

## Source and verification

Tabs: citrate-core `src/shell/places.ts`. Chat, pins, alerts: `src/surfaces/groups/`. Roles and invites:
`memberRoles.ts`, `GroupMembers.tsx`, `src-tauri/src/invites.rs` (14-day expiry). History:
`src-tauri/src/lanes/l4/groups_history.rs` (sealed, up to 5000 messages per group, removed at sign-out).
Train together: `src/fl/RoundsRoute.tsx`, `src/fl/Matches.tsx`, `src/fl/joinAvailability.ts`
(`PQ_FL_SEND_IN_BUILD` false). Work settings: `src/fl/WorkSettings.tsx`. Checked against `3ec260d9` (0.6.6).
Status: **Implemented**, pre-audit; training rounds are not joinable from the app.
