---
title: What changed in Citrate Core 0.6.0 to 0.6.6
codex_slug: /core/releases
tier: public
org_scope: ~
source_kind: authored
source: citrate-core docs/releases/v0.6.0.md to v0.6.6.md, the signed update feed notes of each release, citrate-core main at 3ec260d9
surfaces: [CORE-releases]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit). 0.6.0 to 0.6.6 are published
created: 2026-12-18T00:00:00Z
branch: docs/066-core-features
updated: 2026-12-22T00:00:00Z
author: Larry Klosowski
nav_order: 1.6
---

This page lists what each Citrate Core release in the 0.6 series changed, in plain terms, with a link to
the page that explains each change. It is for members deciding what to expect after an update, and for
anyone checking what a release actually did. The update notes each release displayed are kept as
published in the citrate-core repository under `docs/releases/`; corrections go in a later release's
notes, never into an earlier one.

Every release from 0.6.0 to 0.6.6 was a required update, so the oldest version that can follow the network is now 0.6.6. See [updates](/core/updates) for what that means.

## 0.6.6 (published 2026-12-22)

- **Setup badge.** Membership setup is a small badge in the bottom-right corner of every page, reading
  **Membership** and the number of steps done out of seven. Click it to see the steps and act on them. It
  disappears when every step is done and comes back if a step needs you again. See
  [membership](/core/membership).
- **Read from the network.** Setup, the account and staking tab on **Node**, and **Node › Status** read your membership
  from the network. Your member token shows as done as soon as it is on the network. If sending the mint came
  back unclear, Core keeps checking the network and tells you when the token appears. The staked amount comes
  from your node bond, and the node bond rows refresh on their own, about every 45 seconds.
- **Your node.** Once your member token is live, Core creates your node's producer key itself. Setup shows two
  cards, **Node bond** and **Enroll your node**; enrolling opens a member account review for you to approve. Setup says
  **Producing blocks** only when the network shows blocks from your node. See [run a node](/core/run-a-node).
- **Model downloads.** A model that needs your approval before it downloads shows the approval at the top of
  **Marketplace › Models**, and the model's button reads **Awaiting your approval** until you accept or cancel.
  See [models and apps](/core/models).
- **Faucet off.** Where Core used to offer the faucet, it reads the faucet's status and says "Faucet off
  during the soak. Member token, node bond and enrollment are sponsored."
- **Agent approvals** read **Allow** or **Deny**. If a step did not run, the reply says so and never shows it
  as done. See [approvals](/core/approvals).
- **Stake answers.** Asked about your stake, your agent answers from your node bond.
- **Local model.** Actions the built-in local model asks for now run and can follow one another, instead of
  showing up as text in the chat.

## 0.6.5 (published 2026-12-21)

- **Member token.** Core finishes your member token on the current network. In 0.6.4 it could stop at
  "Prove membership and prepare the mint". Core now confirms your membership with a few reads of the network
  instead of reading its whole history, and after the update it tries again by itself.
- If the network has not caught up with your membership yet, Core says "Core could not confirm your membership
  on the network yet; it will try again." and retries a couple of minutes later. Nothing is sent until your
  membership checks out.

## 0.6.4 (published 2026-12-21)

- **One guided setup** from sign-in to producing: signed in, membership paid, ID verified, member token, node
  enrolled, node bond, and producing blocks. Each step shows what Core reads for it now, and a step this version
  cannot do on your network says so. (0.6.6 moved this card into the corner badge.)
- **ID verification is optional.** You can sign in, pay, and run a full node without it. A paid membership that
  waits on your ID asks you to verify it before your node can produce blocks. **Node › Status** shows the same
  with a **Verify ID** button.
- **Automatic member token.** Once you have paid and your ID is verified, Core makes your member token on your
  member account by itself, asking at most one approval to link the member account.
- **Node enrollment.** With a member token, Core enrolls your node as a block producer from your member account,
  after your approval.
- **Recovery guardians.** On the **Identity** tab of the account and staking tab on **Node** you can name two to five other members as recovery
  guardians in one approval. By default any 2 of 3 can approve a recovery, which waits 14 days, and your device
  can stop it. The screen to start a recovery from a new device is not in 0.6.6. Optional, not part of setup. See [recovery guardians](/core/recovery-guardians).
- **Fewer questions from your agent.** New setups start at **Auto for safe actions** in your Citrate Workspace
  folder, renewed while you use Core; an earlier install gets a setup card that offers the same switch once.
  Approval cards can allow the rest of a session, and Hermes no longer asks before saving a memory or journal
  entry at that level. See [permissions and autonomy](/core/permissions).
- **Ordinary commands without asking.** Under Auto for safe actions, Hermes, Codex, and goose run ordinary
  commands (builds, tests, local git) in the folders you granted without asking. Pushes, sending data out,
  package installs, admin commands, changes outside your folders, and control of the screen still ask, and so
  does any command after the agent reads a web page or a connected app. These commands run outside Core's
  sandbox; see [the agent sandbox](/core/agent-sandbox). Codex can edit files in its session folder, and stays
  read-only where its own sandbox cannot start on Linux.
- **A calmer chat.** One **⋯** menu holds the chat's tools; **Simple** view (the default) shows the
  conversation, and **Advanced** view adds each reply's model, steps, and sources.
- **Web search with no setup** on macOS and Linux: the first time Hermes needs it, Core sets up a private
  SearXNG search program on your computer, which takes about a minute. On Windows, web search needs your own
  SearXNG for now.
- **Window size.** The window opens larger and fits smaller screens.
- **Faucet buttons retired** (they could show "HTTP 502").
- **Dashboard links** to tutorials and SDKs open real documentation pages.
- **Windows.** Updating while a local model is loaded no longer stalls the installer. Setup does not grant the
  Citrate Workspace folder by itself on Windows: grant a folder for writing first (Settings › Agent ›
  2 · Details › Terminal & folders). The notes call this "Settings, Grants".
- **Hardening** of the agent runtime and of the bundled node.

## 0.6.3 (published 2026-12-18)

- **No 12-second cut-off.** An agent turn runs until it finishes or you press Stop.
- **Approvals wait for you.** An approval card no longer expires; the run pauses until you answer or stop it.
  A waiting card shows in your inbox and as a system notification, and Stop closes that session's cards. See
  [approvals](/core/approvals).
- **How your agent asks.** Three modes in Agent settings: **Ask each time** (the default then), **Auto for safe
  actions** (1 to 24 hours, 8 by default), and **Approve the plan**, plus a **Done without asking** list.
- **Full autonomy.** Let chosen agents act without asking for 1 to 8 hours (2 by default), after a typed
  confirmation; a banner on every screen shows the time left and a Stop button.
- **Agent profiles.** The first time you start Codex, goose, or Hermes, you sign what that agent may do
  without asking, or choose to be asked each time.
- **Hermes hands a task to Codex** in a folder you granted, after one card.
- **Local git branches.** A project can let Hermes create and switch local branches without asking; push
  still asks.
- **Let agents read** switch for each connection.
- **Windows.** Local AI works (in 0.6.2 the local model server closed while loading a model), and Core no
  longer opens console windows.
- **Hardening** of how Codex and goose start, of the command runner, of which commands may run without
  asking, of goose screen control, and of when a node produces blocks: only with a validator bond or a
  membership grant on chain.

**Corrections to the 0.6.2 notes**, as 0.6.3 published them: in 0.6.2 any agent turn longer than 12 seconds
failed with "timed out after 12000ms", on every model, so goose and Codex did not reliably finish a turn on the
local model; and the 0.6.2 local model server on Windows closed while loading any model.

## Still not in the app as of 0.6.6

- **Joining a training round.** The **Train together** screens show rounds, but join, withdraw, opening a round
  and dataset records read "Joining a round from the app is available in the next update" on the current
  network (`PQ_FL_SEND_IN_BUILD` is false in `src/fl/joinAvailability.ts`). The 0.6.1 line about joining from
  the app did not hold on this network. See [train together](/core/groups#train-together).
- **The app catalog.** **Marketplace › Apps** lists nothing until a catalog signed with the catalog key can be
  verified, and that key has not been issued. Installing MCP servers from the Marketplace is off
  (`MARKETPLACE_INSTALL`); add a server in **Settings › Agent › 2 · Details › MCP servers**.
- **The faucet** is off during the soak.
- **Remote MCP sign-in** for connections is off (`MCP_REMOTE_AUTH`), and Slack, Asana, and HubSpot do not
  connect.
- **The signed mesh transport** between your machines is off unless you turn it on (`TRANSPORT_SIGNED_OFF`).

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

## Source and verification

The 0.6.0 and 0.6.1 text is the published update feed notes, recorded in citrate-core
`docs/releases/v0.6.0.md` and `docs/releases/v0.6.1.md`. The 0.6.2 text is the live feed's `notes` field
read on 2026-12-18 with no cache-buster. The 0.6.3 to 0.6.6 sections summarise the signed feed notes of each
release; the "still not in the app" list is checked against citrate-core main at `3ec260d9` (0.6.6). In
`docs/releases/`, some files still carry a "draft" header from before publication; the published feed is
the record. Status: **Implemented**, pre-audit. Several 0.6.4 to 0.6.6 membership steps (the automatic member
token, enrollment, producing) are wired to the network, and this page does not claim a completed run of each
on the live network.

The proof labels used across these pages (implemented, wired, runtime-proven) follow the method the
team builds with; see [Agentile](/methodology/agentile).
