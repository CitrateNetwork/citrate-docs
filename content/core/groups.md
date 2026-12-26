---
title: Groups, members, and training together
codex_slug: /core/groups
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/shell/places.ts, src/onboarding/Onboarding.tsx, src/surfaces/HaveAnInvite.tsx, src/surfaces/InvitePanel.tsx, src/shell/groupLabels.ts, src/components/OrchardGroupMenu.tsx, src/surfaces/groups/GroupChat.tsx, src/surfaces/groups/GroupMembers.tsx, src/surfaces/groups/GroupSheets.tsx, src/surfaces/groups/groupPins.ts, src/surfaces/groups/memberRoles.ts, src/surfaces/groups/groupAlerts.ts, src-tauri/src/invites.rs, src-tauri/src/lanes/l4/groups_history.rs, src/fl/RoundsRoute.tsx, src/fl/Matches.tsx, src/fl/joinAvailability.ts, src/fl/WorkSettings.tsx, src/fl/TrainingFlow.tsx, src/fl/LiveRound.tsx, src/fl/Datasets.tsx, src/fl/TrajectoryConsent.tsx, src/fl/OpenRound.tsx, src/fl/roundDraft.ts, src/fl/Adapters.tsx, src/models/AdapterEvalRunner.tsx, src/surfaces/Cluster.tsx, src/shell/Sidebar.tsx, src-tauri/network/profiles.json
surfaces: [CORE-groups, CORE-train]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-26T00:00:00Z
branch: codex/almanac-canonical-dec26
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.5
---

Open **Groups › Chat** to join a conversation. Group membership lets you chat. Joining the group's cluster connects your machine for file sharing. Each training round has its own participation controls.

## Join a group

Open the `citrate://invite` link you received in Core.

- During [sign-in](/core/getting-started#sign-in), choose **Have an invite?**, paste the link and choose **Open**. Core keeps the invite while you finish setup.
- From **Groups › Chat**, expand **Your groups**, choose **Join with an invite**, paste the link and choose **Check invite**.

![The empty invite field and Open button above the Citrate sign-in form.](/images/core/0.6.8/group-invite.webp)

*Core 0.6.8.*

Check the group name and sender, then choose **Join** to send your request. Once the person who invited you approves it, open the group in **Chat**.

An invite works once and expires after 14 days. If it has expired or someone already used it, ask the owner or an admin for a new one.

## Run a conversation

In **Groups › Chat**, expand **Your groups**. Type a name in **Search groups** and select a conversation. Opening a mention takes you to the conversation it came from. Collapse **Group details** for more room.

- **Invite someone.** Choose **Create a group** to start your first group. Core opens **Members**. Owners and admins can send a single-use link. Share it privately with the intended recipient. If they still use 0.6.8, choose **Copy for 0.6.8** when available.
- **Name a group.** In **Members**, enter a name in **Group label on this device** and choose **Save label**. Only your account sees the name on this device. Clear the field and save again to remove it.
- **Pin a message.** Owners and admins can pin up to three messages. When all three slots are full, choose which pin to replace.
- Open **Chat › Alerts** for invite requests, replies from Hermes and round drafts awaiting review. Select an alert to open the place where you can act.
- Open **Members** to see roles. Read-only members can follow the conversation but cannot post or share files. Only the owner can change an admin's role. Check the selected person before choosing **Offboard**. This action is permanent.

## Ask Hermes in a group

**Everyone in the group can read your question.** To review an answer privately, turn on **Keep Hermes replies private while I’m in this group** below the message box before sending your question.

1. Mention **@Hermes** in your message and choose **Send**.
2. Read the answer. Choose **Dismiss** to leave it out of the chat, or **Review to share** to check the text and recipients before posting.
3. Share or dismiss the answer before asking again. Your next question to Hermes replaces the private reply.

Changing groups or membership resets the preference. Training proposals and answers flagged for review open a review card.

## Share a file

**Anyone with the file link can read it.** Check the contents before you select a file. Selecting it from disk starts sharing immediately.

1. Open the conversation and choose **File**.
2. If prompted, choose **Join the cluster**. The group's machines keep copies of shared files available while at least one machine holding a copy is online.
3. Choose **Pick a file from disk** and select the file.

If members cannot open a file you added through [Node › Storage › Files](/core/tour#storage), that copy may be encrypted for your device. To share a readable copy, select the original from disk in the conversation.

## Train together

A training round gives several computers a shared task. Each computer works on local examples, and the coordinator tracks the work. Open **Train together** in the sidebar or **Groups › Train together**. Reading the overview sends no training data and leaves participation unchanged.

On the Citrate testnet, you can browse rounds, prepare local datasets and save a round draft. Joining or launching a round from the app is unavailable.

### Check the three signals

Open **Matches › Training overview**. Read each card separately. In this example, the node has four public peers, but the coordinator did not answer. Recording is on and there are no saved sessions or training sets yet.

![Training overview on macOS shows zero training sets, an unreachable coordinator and four direct peers.](/images/core/0.6.8/training-overview.webp)

*Core 0.6.8.*

| Signal | What to look for |
|---|---|
| **Local inputs** | Counts of recorded Hermes sessions and training sets built from them on this computer. Check **Datasets** for other sources. |
| **Coordinator** | The signed list of rounds. **No rounds listed** means the coordinator returned an empty list. |
| **Node network** | The node's public peer count and local block height. Choose **Node status** to [check sync](/core/run-a-node) or **Group connections** to [inspect your group's machines](/core/fleet-wizard#check-a-group-cluster). |

Choose **Read again** if a reading is stale. **Unknown** means Core could not get a reading. **Unreachable** means the coordinator did not reply. **Untrusted list** means the list failed its signature check. Wait for a verified list before relying on it.

### Follow a round

When the coordinator lists rounds, choose a **Round** and check **Requested data**. The coordinator reports how many tasks it assigned, how many came back and how many it verified or rejected. **Ledger** shows the network record and block separately. Work can appear in the coordinator's report before the network records it.

Turn on [High-control mode](/core/settings#advanced-controls) to reveal **Live round**, **Open a round**, **Datasets**, **Adapters** and **Payouts**. If **Live round** has no joined round to show, choose **See matches** to return to the list.

![Live round shows the See matches button when this account has no active round to display.](/images/core/0.6.8/live-round.webp)

*Core 0.6.8.*

### Set your terms

Under **Settings › Work**, choose the hours, power conditions and kinds of data you allow. **Matches** lists rounds that fit your terms. Under **Consent**, review each round and choose **Withdraw** to revoke its permission.

**Train on my verified conversations** controls whether Hermes records eligible sessions for training. A change takes effect the next time Hermes starts. Turning recording off deletes the assembled conversation training sets. Use the separate checkbox if you also want to delete the recorded conversations.

### Prepare local examples

Open **Datasets › Build a dataset**. For a first dataset, use a folder of examples you have permission to use.

1. Choose **Local files › Choose a folder**. Select only the folder you want Core to read.
2. Enter a **Dataset name** and a **Data class**, such as `support-tickets`. The class describes the kind of examples in the folder. Compare it with a round's **Requested data**.
3. Review the folder and consent text, then choose **Build locally**. If Core asks for read access, check the path. The [folder grant](/core/permissions#grant-a-project-folder) also lets Hermes read it.

To use recorded sessions instead, choose **Hermes conversations** and check your recording setting. Building a dataset keeps it on this computer. Participation in a round requires separate consent.

### Draft a training round

Under **Open a round › Template**, choose a group and a task. **Fine-tune on members' data** trains a small set of changes to an existing model, called a LoRA adapter. **Evaluate a model** collects scores. **Build a dataset** organizes examples into a shared version.

![The fine-tuning template asks for a data class, model architecture, minimum GPU memory and estimated time.](/images/core/0.6.8/open-round.webp)

*Core 0.6.8.*

1. Enter the data class and model requirements. Under **Budget and rate**, compare the total budget with the rate for each assignment.
2. Under **Who and coordinator**, choose who may join. Review the coordinator address configured on this device.
3. Open **Preview and sign** to check the requirements, budget and deadline. Choose **Save draft** to keep the plan on this device. Saving a draft spends no funds.

![The Who and coordinator step lists group eligibility options and the configured coordinator address.](/images/core/0.6.8/coordinator.webp)

*Core 0.6.8.*

### Check a LoRA adapter

An adapter changes how the base model responds. Open **Adapters** to compare its performance with the original model before loading it.

1. Choose **A round result** for an adapter file (`.gguf`) with its round report (`.json`), or **A local file** for a standalone adapter.
2. Enter the expected SHA-256 checksum from the adapter's source and choose **Run the eval here**. You can also supply matching scorecards. Use the same model, dataset version and sample size for both runs.
3. Choose **Run the eval gate**. **ACCEPT** requires that no metric got worse and the average of the shared metrics improved. Review all checks before choosing **Load adapter**, which restarts the local model.

![Adapters shows file checks on the left, the scorecard comparison in the center and Load adapter disabled until checks pass.](/images/core/0.6.8/adapters.webp)

*Core 0.6.8.*
