---
title: What changed in Citrate Core 0.6.0, 0.6.1, and 0.6.2
codex_slug: /core/releases
tier: public
org_scope: ~
source_kind: authored
source: citrate-core docs/releases/v0.6.0.md, docs/releases/v0.6.1.md, the 0.6.2 signed update feed notes (published 2026-12-16), merged pull requests #1871 to #1885 on main
surfaces: [CORE-releases]
audited_against_sha: ede3ca63
status: Implemented (pre-audit). 0.6.0, 0.6.1, and 0.6.2 are published; the 0.6.3 section lists work merged on main that no release carries yet
created: 2026-12-18T00:00:00Z
branch: docs/062-install-updates
author: Larry Klosowski
nav_order: 1.6
---

This page lists what each Citrate Core release in the 0.6 series changed, in plain terms, with a link to
the page that explains each change. It is for members deciding what to expect after an update, and for
anyone checking what a release actually did. The update notes each release displayed are kept as
published in the citrate-core repository under `docs/releases/`; corrections go in a later release's
notes, never into an earlier one.

All three releases were required updates. See [updates](/core/updates) for what that means.

## 0.6.2 (published 2026-12-16)

- **Membership.** The membership card has a new **Register with Citrate** step. It sends your membership
  commitment to Citrate identity and waits until it is recorded on the network, which a mint needs. A
  refused or slow mint is explained in one plain sentence, and a refusal for a membership or identity
  reason tells you your own reason. See [membership and mint](/core/membership).
- **Sign-in.** A session that has ended is renewed once, then ended, instead of being retried every few
  seconds. Sign-out waits for a slow identity service, and if the saved sign-in could not be erased,
  Core shows you signed out and says so. If you signed in on an earlier version, sign in once more.
- **Account.** If this device has no member account yet, Send says so and asks you to mint your
  membership first. Receive shows an address only when a send to it can arrive.
- **Agents.** Choose goose or Codex from the Agents tab; each agent says whether it is ready on this
  computer. Run several agent sessions at once, with a switcher that shows when one is waiting for your
  approval. On the local model, goose and Codex now finish a turn. See [the Agent place](/core/agents).
- **Connections.** One list. Each row says whether your agents are offered that connection, and every
  change an agent makes through a connection asks you first. A connection made before 0.6.2 starts
  with agent reads off.
- **Models.** An image or video model is no longer started as the chat model. Installed models show
  what they can do.
- **Images and video.** Images and video in a chat show inline, including images you generate. They are
  stored sealed on this device, up to 5 GB. When full, the oldest unpinned items are removed first. Pin
  an item to keep it, or use **Delete all media** in the media tray.
- **Chats.** Messages and replies sit in bubbles, a code block's Copy button no longer covers the code,
  and the newest message is at the bottom again, with **Jump to latest** when you have scrolled up.
- **Read aloud** uses your system's voices where it can, and says why when it cannot speak.
- **Sign-out** removes the group chat history kept on this device. Core asks first, and tells you if the
  removal did not finish.
- **Node.** The setup cards say what this network has, and **Node › Machines** can check your firewall
  (read only). See [run a node](/core/run-a-node).
- **Linux AppImage.** Codex starts. In 0.6.1 it crashed at start in the AppImage.
- **Hardening** of the built-in agent's node access, of the review shown before a member account call,
  of connector reads, of image request spend caps, and of group links.

**Corrections to the 0.6.1 notes**, as 0.6.2 published them:

- 0.6.1 could not complete a membership mint from the app. The step that registers your membership with
  Citrate identity was missing; 0.6.2 adds it.
- Send needs a member account, which you get when your membership is minted. In 0.6.1 an install
  without one was told "Exceeds your liquid balance", which was the wrong reason.
- Joining and withdrawing from training rounds need the same member account, so they were not usable in
  0.6.1.
- In 0.6.1, GitHub, Notion, and Google Drive were sign-in only: Core stored the connection and your
  agent could not use it. Google Sheets and Calendar worked with Hermes for accounts on the test list.
  Slack, Asana, and HubSpot did not connect in 0.6.1, and do not connect in 0.6.2 either.
- In 0.6.1, goose and Codex did not finish a turn on the local model. Codex and goose ask before they
  change anything. Codex can read files on your computer without asking, and what it reads goes to the
  model you chose.

## 0.6.1 (published 2026-12-14)

Two lines of the published 0.6.1 notes were wrong, and 0.6.2 corrected them (see the corrections above).
They are kept here as published, each followed by what was true.

- **Membership** (as published): "minting your membership from the app works again. The cost estimate
  for the sponsored mint is fixed." What was true: the cost estimate was fixed, but the registration
  step was missing, so no mint could complete until 0.6.2.
- **Connections** (as published): "connect GitHub, Notion, Slack, Asana and HubSpot. Google Drive,
  Sheets and Calendar work for accounts on the test list while Google reviews the app." What was true:
  GitHub, Notion, and Google Drive were sign-in only, Google Sheets and Calendar worked with Hermes for
  accounts on the test list, and Slack, Asana, and HubSpot did not connect.
- **Account.** Send and your balance use your member account, and you review every send before it goes
  out. (See the corrections above: this needs a minted membership.)
- **Training rounds.** Join a round and withdraw from the app, from your member account, with a review
  step first. (Same correction.)
- **Agents (beta).** Codex and goose run inside Core on macOS and Linux. They ask before they change
  anything, and you approve or deny each action.
- **Hermes** can propose node actions. Each one shows an approval card and runs only after you approve
  it. See [approvals](/core/approvals).
- **Webhooks.** Node and cluster alerts can be sent to your own https endpoints.
- **Quieter node logs.** The bundled node no longer writes a warning for every block.
- **Linux.** Core keeps its keys in your desktop keyring, so your desktop needs a Secret Service keyring
  running.
- **Windows** updates through the app. The coding agents are not in the Windows build.

## 0.6.0 (published 2026-12-13)

- **A new network.** The network moved to a new genesis, and earlier versions cannot connect to it.
  Transactions and history from the previous network are not on the new network. Chain id stays 40204.
- **Post-quantum checks.** Sign-in tokens from Citrate identity must carry an ML-DSA signature as well
  as the classical one, and each update must carry both a classical and an ML-DSA signature, or the app
  refuses it.
- **Your agent has its own place in the app.** You choose how much it may do on its own (Human in
  Control), and an action that needs your approval asks first. See
  [permissions and autonomy](/core/permissions).
- **Group chats** gained display names, up to three pinned messages, and photos and files in the
  composer.
- **Your machines.** Link your own computers over a private connection, with a plain label for how each
  link is secured. See [connect your machines](/core/fleet-wizard).
- **Voice out** with your system voices, image generation in chat through your own provider key, and a
  licence check before a model downloads.
- **Private files** are encrypted before they are stored on IPFS.
- **Closing the window** keeps Citrate Core running in the menu bar or tray. You can turn this off in
  Settings.
- Not in 0.6.0: sending value from the app and the balance of your new account (they came in 0.6.1),
  joining and leaving training rounds (0.6.1), store and component installs (off), and paid inference
  and the faucet on the new network (off).

## Merged on main, not yet released (0.6.3)

These changes are merged into citrate-core main. No published release carries them yet, and none has
been run in the packaged app. They are listed so you know what is coming; the pages they link to mark
each one as coming in 0.6.3.

- An agent turn is no longer cut off at 12 seconds. A long turn runs until it finishes or you press
  Stop (#1871).
- Hermes can hand one coding task to Codex on this computer, after one approval card, in a folder you
  granted (#1872).
- Codex and goose launch so that Core answers their permission asks, never the agent itself (#1873).
- Runtime permission profiles: the first time you start a session with Codex, goose, or Hermes, you
  sign off on what that runtime may do without asking, or choose to be asked each time (#1874, #1875,
  #1878).
- An agent's approval card over ACP (Codex, goose, Hermes over ACP) waits for you instead of ending
  after 15 minutes; connected app cards and Hermes's own sidecar cards keep their deadlines. A waiting
  card reaches the inbox and an operating system notification (#1879, #1882).
- A project can let Hermes make and switch local git branches without asking; push still asks (#1881).
- A visible **How your agent asks** switch with three modes: Ask each time, Auto for safe actions, and
  Approve the plan, plus a **Done without asking** list (#1885).

See [permissions and autonomy](/core/permissions) and [approvals](/core/approvals).

## Source and verification

The 0.6.0 and 0.6.1 text is the published update feed notes, recorded byte for byte in citrate-core
`docs/releases/v0.6.0.md` and `docs/releases/v0.6.1.md`. The 0.6.2 text is the live feed's `notes` field
read on 2026-12-18 with no cache-buster. The 0.6.3 list is from the merged pull requests on citrate-core
main at `ede3ca63`. Status: **Implemented**, pre-audit; the 0.6.3 items are merged, not released, and not
runtime-proven.

The proof labels used across these pages (implemented, wired, runtime-proven) follow the method the
team builds with; see [Agentile](/methodology/agentile).
