---
title: Groups, members, and training together
codex_slug: /core/groups
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/surfaces/groups/GroupChat.tsx, src/surfaces/groups/GroupMembers.tsx, src/surfaces/groups/GroupSheets.tsx, src/surfaces/groups/groupPins.ts, src/surfaces/groups/memberRoles.ts, src/surfaces/groups/groupAlerts.ts, src-tauri/src/invites.rs, src-tauri/src/lanes/l4/groups_history.rs, src/fl/RoundsRoute.tsx, src/fl/Matches.tsx, src/fl/joinAvailability.ts, src/fl/WorkSettings.tsx, src/fl/TrainingFlow.tsx, src/surfaces/Cluster.tsx, src/shell/Sidebar.tsx
surfaces: [CORE-groups, CORE-train]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.5
---

Open **Groups › Chat** to join a conversation. Group membership lets you chat. Joining the group's cluster connects your machine for file sharing. Each training round has its own participation controls.

## Join a group

1. Choose **Join with an invite** and paste the `citrate://invite` link you received.
2. Choose **Check invite**, confirm the group name and send your request.
3. The person who invited you approves the request. Open the group in **Chat** once you have access.

An invite works once and expires after 14 days. If it has expired or someone already used it, ask the owner or an admin for a new one.

## Run a conversation

Choose **Create a group** to start one. Owners and admins can invite people and pin up to three messages. When all three slots are full, choose which pin to replace.

- Mention **@Hermes** to ask your agent a question in the conversation.
- Open **Chat › Alerts** for invite requests, replies from Hermes and round drafts awaiting review. Select an alert to open the place where you can act.
- Open **Members** to see roles. Read-only members can follow the conversation but cannot post or share files. Only the owner can change an admin's role. Check the selected person before choosing **Offboard**. This action is permanent.

## Share a file

**Anyone with the file link can read it.** Check the contents before you select a file. Selecting it from disk starts sharing immediately.

1. Open the conversation and choose **File**.
2. If prompted, choose **Join the cluster**. The group's machines keep copies of shared files available while at least one machine holding a copy is online.
3. Choose **Pick a file from disk** and select the file.

If members cannot open a file you added through **Node › Storage › Files**, that copy is sealed to your device. To share a readable copy, select the original from disk in the conversation.

## Train together

A training round gives several computers a shared task. Each computer works on local examples, and the coordinator tracks the work. Open **Train together** in the sidebar or **Groups › Train together**. Reading the overview sends no training data and leaves participation unchanged.

### Check the three signals

| Signal | What to look for |
|---|---|
| **Local inputs** | Counts of training sets and session files on this computer, plus the recording setting. |
| **Coordinator** | The signed list of rounds. **No rounds listed** means the coordinator returned an empty list. |
| **Node network** | The node's public peer count and block height. Use **Group connections** to see the machines in your group. |

Choose **Read again** if a reading is stale. **Unknown** means Core could not get a reading. **Unreachable** means the coordinator did not reply. **Untrusted list** means the list failed its signature check. Wait for a verified list before relying on it.

### Follow a round

Choose a **Round** and check **Requested data**. The coordinator reports how many tasks it assigned, how many came back and how many it verified or rejected. **Ledger** shows the network record and block separately. Work can appear in the coordinator's report before the network records it.

Use **Node status** to [check your node](/core/run-a-node) or **Group connections** to [inspect the cluster](/core/fleet-wizard). A healthy node can have public peers even when no other group machine is connected.

### Set your terms

Under **Settings › Work**, choose the hours, power conditions and kinds of data you allow. Review consent for each round there and choose **Withdraw** to revoke it. **Matches** lists rounds that fit your terms.

Core 0.6.8 supports browsing rounds on the testnet. Joining or opening a round from the app is unavailable. **High-control mode** adds detail about rounds, datasets, adapters and payouts without changing participation.
