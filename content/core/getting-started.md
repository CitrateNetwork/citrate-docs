---
title: Getting started with Citrate Core
codex_slug: /core/getting-started
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/onboarding/Onboarding.tsx, src/setup/firstRun/firstRun.ts, src/setup/firstRun/HicStep.tsx, src/setup/registry.ts, src/setup/cards/ (index.ts, controlLevel.tsx, money/), src/App.tsx
surfaces: [CORE-onboarding, CORE-setup]
audited_against_sha: ede3ca63
status: Implemented (pre-audit), Citrate Core 0.6.2
created: 2026-09-07T00:00:00Z
updated: 2026-12-18T00:00:00Z
branch: docs/062-onboarding-membership-node
author: Citrate team
nav_order: 2
---

This page walks the first run of Citrate Core 0.6.2, from the welcome screen to a working app. It is for
anyone who has just [installed](/core/install) the app. The first run is short: two steps, then a setup
checklist you work through at your own pace.

## What it is

Earlier versions walked every member through one long wizard. Since 0.6.0 the first run asks for only two
things, who you are and how much your agent may do on its own, and opens the app. Everything else, from
syncing the node to minting your membership, is a card on a setup checklist. No card blocks you from
using the app.

## How to use it

### 1. Welcome

The welcome screen says what runs on this machine: a node, an account, and Hermes. Your keys stay here,
running a node is free, and membership is optional. Choose **Join the network**.

> **Screenshot pending.** Slot for the 0.6.2 welcome screen (`/core/onboarding-welcome-062.png`). The
> SHOTS lane lists finished images in its report.

### 2. Sign in (required)

Under **Sign in with your Citrate identity**, choose **Continue in your browser**. The sign-in runs
against Citrate identity (`auth.citrate.ai`) in your browser and returns to the app over a local
loopback. A first-time visitor creates an identity there; a returning one signs back in. Then choose
**Continue**.

Since 0.6.0 the app accepts a sign-in only if Citrate identity signed it with both a classical and an
ML-DSA signature. Every step after this one needs a live session.

> **Screenshot pending.** Slot for the 0.6.2 sign-in step (`/core/onboarding-sign-in-062.png`). The SHOTS
> lane lists finished images in its report.

### 3. Choose your control level (can wait)

**Choose your control level** decides how much your agent may do before it asks you. You pick one of
HIC-0 to HIC-3 and choose **Confirm this level**, or choose **Not now**. Until you choose, your agent runs
at HIC-1 and asks before every action, and the card stays on your checklist. At every level, signing and
key operations wait for you. The levels are explained in [permissions and autonomy](/core/permissions).

> **Screenshot pending.** Slot for the control level step (`/core/onboarding-control-level.png`). The
> SHOTS lane lists finished images in its report.

The app then opens on the agent chat.

### 4. Work through the setup checklist

A pill in the header and the **Agent › Setup** tab show the checklist. Each card says what it does and
whether it is done, waiting on something, or not available on this network. The cards, in order:

| Card | What it does |
|---|---|
| Choose your control level | the same choice as step 3, if you chose Not now |
| Sync your node | your node catches up with the network; a first sync takes several hours |
| Get a local model | downloads a local model (about 4.6 GB) so the agent can run on this computer |
| Choose your agent's voice | picks one of the Hermes [personas](/core/personas) |
| Check your agent's setup | confirms the agent and its tools are ready |
| Link a machine | links another computer of yours, see [connect your machines](/core/fleet-wizard) |
| Join a group | joins a group for shared chat and work |
| Verify your identity | completes the identity check that membership needs |
| Membership | creates and mints your membership, see [membership and mint](/core/membership) |
| Membership bond grant | not available on the current network |
| Activate your validator | not available on the current network |

The last two cards stay in the list so you can see they exist. On the current network they say so plainly:
"This network has no membership bond grant" and "Validator activation is not available on this network
in this version of the app."

> **Screenshot pending.** Slot for the setup checklist (`/core/onboarding-setup-checklist.png`). The SHOTS
> lane lists finished images in its report.

## After onboarding

- Mint your membership when your identity check is done: [membership and mint](/core/membership). Sending
  value and joining training rounds need the member account the mint creates.
- Read [run a node](/core/run-a-node) to see what your node is doing and how to keep it healthy.
- Read [keys and safety](/core/safety) to understand where your keys live and how signing works.
- Meet your agent: [the Agent place](/core/agents).

## Failure modes

- **Sign-in does not return to the app.** The browser sign-in hands back to the app over a local loopback
  address. Keep the app open while you sign in, and try **Continue in your browser** again.
- **The control level cannot be read.** The app says so and your agent runs at HIC-1, asking each time,
  until it can.
- **You signed in on an earlier version.** After updating to 0.6.2, sign in once more.

## Source and verification

First-run stages: citrate-core `src/setup/firstRun/firstRun.ts` (sign in, then control level). Checklist
order: `src/setup/registry.ts` and `src/setup/cards/`. Bond and validator cards on the current network:
`src/setup/cards/money/account.ts` and `validator.ts`. Members who were part-way through the old wizard
on 0.5.9 still see the old step sequence until they finish it. Status: **Implemented**, pre-audit.
