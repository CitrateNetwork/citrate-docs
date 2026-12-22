---
title: Troubleshooting Citrate Core
codex_slug: /core/troubleshooting
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/node.rs, src/shell/updater.ts, src/wallet/pqCall.ts, src/identity/StarkMembershipCard.tsx, docs/RELEASE_LINUX.md, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/releases/v0.6.1.md to v0.6.6.md, the feed notes of 0.6.2 to 0.6.6, src-tauri/src/lanes/l0/member_token_auto.rs, src-tauri/src/lanes/l0/node_enroll.rs; pull requests #1752, #1759, #1817, #1871, #1983, #1993, #1994
surfaces: [CORE-node, CORE-settings, CORE-agent, CORE-identity]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6
created: 2026-09-07T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Citrate team
nav_order: 7
---

Common problems in Citrate Core 0.6.6 and what to do about them. If nothing here covers your case, the
**Node** place's log tail and the app's settings are the first places to look.

## Install and start

**The window opens blank on Linux.** On some Linux graphics stacks the interface cannot get a GPU
surface. Start the app with `WEBKIT_DISABLE_DMABUF_RENDERER=1` set in the environment. This is a known
interaction with certain drivers, not a problem with your account or node.

**The app cannot store keys on Linux.** Citrate Core keeps its keys in your desktop keyring and needs a
running Secret Service keyring, such as GNOME Keyring or KWallet. Start one, then open the app again.

**The AppImage will not start.** Check that it is allowed to run (`chmod +x`), that it matches your
processor (`uname -m`: `x86_64` or `aarch64`), and, for ARM64, that your system has glibc 2.39 or later.
See [install](/core/install).

## Updates

**A required update screen covers the window.** Your version is below the minimum the network needs.
Let the download finish and restart. If it says no update could be found, check your connection; the app
looks again every few minutes. See [updates](/core/updates).

**The banner asks you to quit and reopen.** The update may already be installed. Quit Citrate Core fully
and open it again.

**Windows does not finish an update.** Download the current installer and run it. Your data folder is
kept. Since 0.6.4 an update no longer stalls while a local model is loaded.

## Sign-in

**You are asked to sign in again after updating from a version before 0.6.2.** Expected once.

**Sign-in seemed to retry forever on 0.6.1.** Fixed in 0.6.2: a session that has ended is renewed once,
then ended, and you are asked to sign in.

**Sign-out says you are signed out but the saved sign-in could not be erased.** Core shows you signed out
and tells you so. Sign in and out again when the identity service is reachable.

## Membership and account

**The member token step is waiting.** Since 0.6.4 Core makes the member token by itself once you have paid
and your ID is verified; the most it asks for is one approval to link your member account. Citrate identity
records commitments in batches, so this can take minutes. See [membership](/core/membership).

**"Core could not confirm your membership on the network yet; it will try again."** The network has not
caught up with your membership. Core retries a couple of minutes later and sends nothing until your
membership checks out (0.6.5).

**The member token stopped at "Prove membership and prepare the mint".** That was 0.6.4. Update to 0.6.5 or
later; Core tries again by itself.

**The mint is refused.** The step says why in one sentence. A refusal for a membership or identity reason
names your own reason, for example an identity check that has not finished.

**Send says you need a member account.** On this network value is held by member accounts, and you get one
when your first member token is minted.

**Receive shows no address.** Core shows an address only when a send to it can arrive. Until your member
account exists on the network, no address is shown.

**"Faucet off during the soak."** The faucet is off for now. The member token, the node bond, and enrollment
are sponsored, so setup does not need it.

## Node

**The node shows zero peers.** Give it a minute or two after a start or an update. If it stays at zero,
your machine is not reaching the network. Check outbound access on port `30303`. **Node › Machines** can
check your firewall for you (read only). If you edited the node configuration by hand, restore the shipped
one.

**The height looks wrong, or you suspect a fork.** Do not run a node binary copied from somewhere else. A
mismatched binary can sync cleanly while computing a different view of the ledger. Reinstalling the
current release restores the matched binary.

**The node uses a lot of memory while catching up.** Syncing is memory-heavy until the node reaches the
current height. A first sync takes several hours; usage settles afterwards.

**Your node is not producing blocks.** A member node starts as a follower. It produces only once your member
token is live, your node is enrolled, it has a node bond or grant on chain, and it is caught up with peers.
The **Status** tab and the membership badge say which step is missing. **Producing blocks** turns done only
when the network shows blocks from your node's key. See [run a node](/core/run-a-node).

**"Not producing yet: Core could not create this node's producer key just now."** Start the node if it is
stopped; Core tries again shortly.

## Agents

**An agent turn fails with "timed out after 12000ms".** That was 0.6.2. Update: since 0.6.3 a turn runs until
it finishes or you press Stop.

**Hermes says "Setting up web search".** On macOS and Linux Core sets up a private SearXNG the first time
Hermes needs web search; it takes about a minute. On Windows, web search needs your own SearXNG for now.

**Auto for safe actions does nothing on Windows.** Setup on Windows does not grant the `Citrate Workspace`
folder by itself yet. Grant a folder for writing in **Settings › Agent › 2 · Details › Terminal & folders**
first.

**Local models close while loading on Windows.** That was 0.6.2. Fixed in 0.6.3.

**Codex says it is read-only on Linux.** Where Codex's own sandbox cannot start, Codex stays read-only and
says so.

**The local model writes an action as text instead of doing it.** That was before 0.6.6; update.

**An agent says a connection is not available.** Open **Connections**. A row says **Connected** only
when your agents can use it; otherwise it says **Signed in** or **Not connected**, and the agent column
says "Not yet available to your agent." Slack, Asana, and HubSpot do not connect in 0.6.6.

**An agent cannot read a connection.** A connection made before 0.6.2 starts with agent reads off. Turn on
**Let agents read** for it in the **Connections** section of the Settings gear page (**Settings › Settings**).

**An approval card is waiting.** Since 0.6.3 an agent's card waits for you with no deadline; it is in the
inbox under the bell. See [approvals](/core/approvals).

**A model download does not start.** It may be waiting for your approval: the approval is at the top of
**Marketplace › Models**, and the model's button reads **Awaiting your approval** (0.6.6).

**An image model will not start as the chat model.** By design since 0.6.2. Core keeps the file and says
it is an image model. Pick a text model for chat.

## Signing

**A signing prompt will not let you approve.** If the account is locked, signing fails closed. Unlock it
and try again. If the prompt shows raw, undecoded data, the app could not decode the action; only
acknowledge raw mode if you are certain of what you are approving. See [keys and safety](/core/safety).

## Where to get more detail

- The **Node** place's log tail and crash records for anything node-related.
- [Run a node](/core/run-a-node) for what a healthy node looks like.
- [Keys and safety](/core/safety) for anything about signing, the account, or updates.
- Report a problem at [github.com/CitrateNetwork](https://github.com/CitrateNetwork). Report a security
  problem privately, as described in [security posture](/security/posture).
