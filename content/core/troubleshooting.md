---
title: Troubleshooting Citrate Core
codex_slug: /core/troubleshooting
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/node.rs, src/shell/updater.ts, src/wallet/pqCall.ts, src/identity/StarkMembershipCard.tsx, docs/RELEASE_LINUX.md, docs/NETWORK_PORTS_AND_FIREWALL.md, docs/releases/v0.6.1.md, the 0.6.2 feed notes; pull requests #1752, #1759, #1817, #1871
surfaces: [CORE-node, CORE-settings, CORE-agent, CORE-identity]
audited_against_sha: ede3ca63
status: Implemented (pre-audit), Citrate Core 0.6.2
created: 2026-09-07T00:00:00Z
updated: 2026-12-18T00:00:00Z
branch: docs/062-install-updates
author: Citrate team
nav_order: 7
---

Common problems in Citrate Core 0.6.2 and what to do about them. If nothing here covers your case, the
`Node` surface log tail and the app's settings are the first places to look.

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
kept.

## Sign-in

**You are asked to sign in again after updating to 0.6.2.** Expected once if you signed in on an earlier
version.

**Sign-in seemed to retry forever on 0.6.1.** Fixed in 0.6.2: a session that has ended is renewed once,
then ended, and you are asked to sign in.

**Sign-out says you are signed out but the saved sign-in could not be erased.** Core shows you signed out
and tells you so. Sign in and out again when the identity service is reachable.

## Membership and account

**The mint card is waiting after Register with Citrate.** Citrate identity records commitments in
batches, so the card checks every 30 seconds, for up to 20 minutes, until yours is on the network. If it
stops checking, choose **Check again**. See [membership and mint](/core/membership).

**The mint is refused.** The card says why in one sentence. A refusal for a membership or identity reason
names your own reason, for example an identity check that has not finished.

**Send says you need a member account.** On this network value is held by member accounts, and you get one
when your membership is minted. Mint first. In 0.6.1 the same situation showed "Exceeds your liquid
balance", which was the wrong reason.

**Receive shows no address.** Core shows an address only when a send to it can arrive. Until your member
account exists on the network, no address is shown.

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

**Your node is not producing blocks.** Expected on the current network. A member node starts as a
follower, and the app turns on block production only for a member with a bond or a grant, which the
current network does not offer yet. The **Status** tab shows the reason. See
[run a node](/core/run-a-node).

## Agents

**Codex crashes at start in the Linux AppImage.** That was 0.6.1. Update to 0.6.2, or use the `.deb`.

**goose or Codex never finishes a turn on the local model.** That was 0.6.1. Fixed in 0.6.2.

**An agent turn fails with "timed out after 12000ms".** A turn longer than 12 seconds is cut off in 0.6.2,
and the next message may say a turn is already running. The fix is merged on main and coming in 0.6.3.
Until then, keep requests to Codex and goose small, and press Stop before you send again.

**An agent says a connection is not available.** Open **Connections**. A row says **Connected** only
when your agents can use it; otherwise it says **Signed in** or **Not connected**, and the agent column
says "Not yet available to your agent." Slack, Asana, and HubSpot do not connect in 0.6.2.

**An agent says to turn on reads "in Settings, Connections", and there is no such switch.** A connection
made before 0.6.2 starts with agent reads off. In 0.6.2 the message points to a switch that is not on
screen yet. This is a known gap, tracked as citrate-core issue #1891.

**An approval disappeared while you were away.** In 0.6.2 an agent card ends after 15 minutes and the
request is refused. Ask the agent again. See [approvals](/core/approvals).

**An image model will not start as the chat model.** By design since 0.6.2. Core keeps the file and says
it is an image model. Pick a text model for chat.

## Signing

**A signing prompt will not let you approve.** If the account is locked, signing fails closed. Unlock it
and try again. If the prompt shows raw, undecoded data, the app could not decode the action; only
acknowledge raw mode if you are certain of what you are approving. See [keys and safety](/core/safety).

## Where to get more detail

- The `Node` surface log tail and crash records for anything node-related.
- [Run a node](/core/run-a-node) for what a healthy node looks like.
- [Keys and safety](/core/safety) for anything about signing, the account, or updates.
- Report a problem at [github.com/CitrateNetwork](https://github.com/CitrateNetwork). Report a security
  problem privately, as described in [security posture](/security/posture).
