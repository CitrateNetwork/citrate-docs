---
title: Getting started with Citrate Core
codex_slug: /core/getting-started
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/onboarding/Onboarding.tsx, src/onboarding/SetupBadge.tsx, src/setup/cards/autoSafe.tsx, src/fl/trainTogetherCard.ts, src/setup/firstRun/firstRun.ts, src/setup/firstRun/HicStep.tsx, src/setup/registry.ts, src/setup/cards/ (index.ts, controlLevel.tsx, money/), src/App.tsx
surfaces: [CORE-onboarding, CORE-setup]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6
created: 2026-09-07T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Citrate team
nav_order: 2
---

This page walks the first run of Citrate Core 0.6.6, from the welcome screen to a working app. It is for
anyone who has just [installed](/core/install) the app. The first run is short: two steps, then a setup
checklist you work through at your own pace.

## What it is

Earlier versions walked every member through one long wizard. Since 0.6.0 the first run asks for only two
things, who you are and how much your agent may do on its own, and opens the app. Everything else, from
syncing the node to minting your membership, is a card on a setup checklist. No card blocks you from
using the app.

## How to use it

### 1. Welcome

The welcome screen says what runs on this machine: a node, your account and keys, and Hermes. Your keys stay here,
running a node is free, and membership is optional. Choose **Join the network**.

![The Citrate Core welcome screen](/core/onboarding-s0-welcome.png)

### 2. Sign in (required)

Under **Sign in with your Citrate identity**, choose **Continue in your browser**. The sign-in runs
against Citrate identity (`auth.citrate.ai`) in your browser and returns to the app over a local
loopback. A first-time visitor creates an identity there; a returning one signs back in. Then choose
**Continue**.

Since 0.6.0 the app accepts a sign-in only if Citrate identity signed it with both a classical and an
ML-DSA signature. Every step after this one needs a live session.

![The sign-in step, the first of two first-run steps](/core/onboarding-s1-sign-in.png)

### 3. Choose your control level (can wait)

**Choose your control level** decides how much your agent may do before it asks you. Since 0.6.4 Core
preselects **HIC-2, Auto for safe actions**: your agent reads, edits, and uses local git in your
`Citrate Workspace` folder without asking, while anything that leaves this computer, money, keys, and
publishing still ask. Choosing it grants that folder first, then turns the mode on. You can pick another of
HIC-0 to HIC-3 and choose **Confirm this level**, or choose **Not now**: until you choose, your agent runs at
HIC-1 and asks before every action, and the card stays on your checklist. At every level, signing and key
operations wait for you. The levels are explained in [permissions and autonomy](/core/permissions).

On Windows, setup does not grant the `Citrate Workspace` folder by itself yet. To use Auto for safe actions
there, first grant a folder for writing in **Settings › Agent › 2 · Details › Terminal & folders**.

> **Screenshot pending.** Slot for the control level step (`/core/onboarding-control-level.png`). The
> SHOTS lane lists finished images in its report.

The app then opens on the agent chat.

### 4. Membership setup and the setup checklist

Two things guide the rest of setup, and neither blocks you from using the app:

- **The membership badge** in the bottom-right corner of every page shows the seven membership steps, from
  signed in to producing blocks. It disappears when they are all done. See [membership](/core/membership).
- **The setup checklist**, on the **Agent › Setup** tab and the setup pill in the account menu, holds the
  rest. Each card says what it does and whether it is done, waiting on something, or not available on this
  network. The cards, in order:

| Card | What it does |
|---|---|
| Choose your control level | the same choice as step 3, if you chose Not now |
| Fewer questions from your agent | shown once to installs set up before 0.6.4: offers Auto for safe actions in your workspace folder; nothing changes until you choose it |
| Sync your node | your node catches up with the network; a first sync takes several hours |
| Get a local model | downloads a local model (about 4.6 GB) so the agent can run on this computer |
| Choose your agent's voice | picks one of the Hermes [personas](/core/personas) |
| Check your agent's setup | confirms the agent and its tools are ready |
| Link a machine | links another computer of yours, see [connect your machines](/core/fleet-wizard) |
| Join a group | joins a group for shared chat and work |
| Train together | opens the training rounds screen, see [train together](/core/groups#train-together) |
| Verify your identity | completes the identity check; optional, needed for the member token and producing |
| Membership | reads your membership on your Citrate account, see [membership](/core/membership) |
| Node bond | your node bond, read from the network, see [run a node](/core/run-a-node) |
| Enroll your node | enrolls your node as a block producer after a member account review |

On a network without the current contracts, the last two read "Membership bond grant" and "Activate your
validator" and say plainly that they are not available there.

> **Screenshot pending.** New slots for the 0.6.6 control-level step with Auto for safe actions preselected
> (`/core/first-run-control-level-066.png`) and the setup checklist (`/core/setup-checklist-066.png`). The
> SHOTS lane lists finished images in its report.

## After onboarding

- Follow the membership badge: [membership](/core/membership). Sending value needs the member account the
  first mint creates. Joining a training round from the app is not available on the current network in
  0.6.6.
- Read [run a node](/core/run-a-node) to see what your node is doing and how to keep it healthy.
- Read [keys and safety](/core/safety) to understand where your keys live and how signing works.
- Meet your agent: [the Agent place](/core/agents).

## Failure modes

- **Sign-in does not return to the app.** The browser sign-in hands back to the app over a local loopback
  address. Keep the app open while you sign in, and try **Continue in your browser** again.
- **The control level cannot be read.** The app says so and your agent runs at HIC-1, asking each time,
  until it can.
- **You signed in on a version before 0.6.2.** After updating, sign in once more.

## Source and verification

First-run stages: citrate-core `src/setup/firstRun/firstRun.ts` (sign in, then control level); the HIC-2
preselect: `src/setup/cards/controlLevel.tsx`. Checklist order: `src/setup/registry.ts` and
`src/setup/cards/index.ts`. Bond and enrollment cards on the current network: `src/setup/cards/money/account.ts`
and `validator.ts`. Badge: `src/onboarding/SetupBadge.tsx`. Checked against `3ec260d9` (0.6.6). Members who were part-way through the old wizard
on 0.5.9 still see the old step sequence until they finish it. Status: **Implemented**, pre-audit.
