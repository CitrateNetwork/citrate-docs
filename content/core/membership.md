---
title: Membership and your membership mint
codex_slug: /core/membership
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/identity/StarkMembershipCard.tsx, src/identity/starkRegister.ts, src/identity/pqMint.ts, src/wallet/pqCall.ts, src/surfaces/Wallet.tsx, src/setup/cards/money/account.ts, src-tauri/src/lanes/l0/membership_stark_register.rs, membership_standing.rs, docs/releases/v0.6.2.md; citrate-identity src/sbt/eligibility.ts
surfaces: [CORE-identity, CORE-wallet, CORE-setup]
audited_against_sha: ede3ca63
status: Implemented and wired (pre-audit) in Citrate Core 0.6.2. Proven on a test network built from merged code (2026-12-16); no mint has yet been made through the card of a packaged build on the live network
created: 2026-12-18T00:00:00Z
branch: docs/062-onboarding-membership-node
author: Larry Klosowski
nav_order: 2.5
---

Your membership is recorded on the network by a mint, and the mint also creates your member account, the
account that holds value and takes part in training rounds. This page is for members minting for the
first time in Citrate Core 0.6.2, and for anyone whose mint was refused or is taking a while.

## What it is

Two things carry the word membership in the app, and they are separate:

- **The Membership card on your setup checklist** reads your membership on your Citrate account. It is
  optional. It opens **Settings › Billing**, which shows the terms; nothing is charged from the card.
- **The membership mint**, on `Node › Wallet`, records one membership per verified person on the
  network. This page is about the mint.

The mint is private by design. Your device makes a membership commitment, Citrate identity records the
commitment on the network once it has checked that you are a verified, adult, single person, and your
device then proves it holds a recorded commitment without saying which one. The mint is sponsored, so
the network fee is paid for members.

The mint also creates your **member account** on the network the first time. Its ML-DSA-65 key is made
and sealed on this device, and your account key co-signs. On the current network, value is held by
member accounts: Send, Receive, and training rounds all use it.

## Before you start

- You are signed in to your Citrate identity.
- Your identity check is complete: the **Verify your identity** card is done. Citrate identity requires
  your latest check to be verified, not expired, adult, and linked to one person. One person holds one
  membership.
- You are on Citrate Core 0.6.2 or later. 0.6.1 could not complete a mint: the step that registers your
  commitment with Citrate identity was missing.

## How to use it

Open `Node › Wallet` and find the membership card. The steps, in order:

1. **Create membership identity.** Your device makes the membership commitment and keeps its secret on
   this device.
2. **Register with Citrate.** Core sends the public commitment to Citrate identity. Identity records
   commitments in batches, so the card then waits: Core checks again every 30 seconds, for up to 20
   minutes. If it stops before the commitment is recorded, choose **Check again**.
3. **Prove membership and prepare the mint.** This opens once Citrate reports your commitment on the
   network and your verification is current.
4. **Register your member account?** The first time only. Read the review, then choose **Approve and
   register**, or **Cancel**.
5. **Approve this mint?** Read the review, then choose **Approve and send**, or **Cancel**.
6. **Wait for the receipt.** Core checks every 4 seconds for up to 15 minutes, and after 5 minutes says
   the mint is taking longer than usual.

Each approval is a review of the decoded call, as described in [approvals](/core/approvals). Nothing is
signed without your click.

> **Screenshot pending.** Slots for the membership card at Register with Citrate
> (`/core/membership-register.png`) and at Approve this mint (`/core/membership-approve.png`). The SHOTS
> lane lists finished images in its report.

## After the mint

- **Send** works from your member account. Before you have one, Send says that sending needs your member
  account and asks you to mint your membership first. (The message names an Identity tab; the membership
  card is on `Node › Wallet`, citrate-core issue #1902.)
- **Receive** shows your member account's address. Until the account exists on the network, no address is
  shown, because a send to it could not arrive.
- **Training rounds**: joining and withdrawing go from your member account, with a review first.

**Get starter SALT.** 0.6.2 includes a card that asks Citrate identity for a one-time starter amount for
testing the network. It stays hidden until Citrate identity offers it, and it is not offered on the live
network at the time of writing. Core names no amount and no recipient and signs nothing for it.

## Refusals and their reasons

When the mint or the registration is refused, the card says why in one sentence. Since 0.6.2 a refusal
for an identity or membership reason tells you your own reason and next step, asked from Citrate identity
with your own session. The reasons you may see:

| Reason | What it means |
|---|---|
| Identity check not verified | finish the **Verify your identity** card |
| Identity check expired | verify again |
| Not confirmed as an adult | membership is for adults |
| Not linked to one person | your check has not been linked to a single person yet; verify again if asked |
| Person revoked | the person record was withdrawn; contact support |
| Another account | this person already holds a membership on another account |
| Too many tries | wait an hour, then try again |

## Design rationale

The network needs to know that each membership belongs to one real, adult person, and it should not learn
who that person is. So the identity check stays with Citrate identity, the network records only a
commitment, and your device proves membership against it. The member account's key is post-quantum
(ML-DSA-65) and lives only on your device, paired with your account key, so no single classical key can
move what it holds.

## Failure modes

- **Lost device keychain.** Your member account has no recovery guardians yet. Its ML-DSA-65 key is kept
  only in this device's keychain. If that is lost, the account and the membership minted to it cannot be
  recovered, whatever else you have backed up. Treat this device with care; see
  [keys and safety](/core/safety).
- **The wait runs out.** Registration can take up to 20 minutes and the receipt up to 15. Waiting longer
  is safe: choose **Check again**. Nothing is sent twice.
- **A reinstall.** Replacing a registered commitment after a reinstall is not offered in 0.6.2.
- **Verified before 0.6.2.** Some identity checks completed before 0.6.2 were not linked to a single
  person. If the card says your check is not linked, verify again.

## Source and verification

Card steps: citrate-core `src/identity/StarkMembershipCard.tsx` and `starkRegister.ts` (30 second checks,
40 tries). Receipt wait: `src/identity/pqMint.ts`. Eligibility: citrate-identity `src/sbt/eligibility.ts`.
Refusals: `src-tauri/src/lanes/l0/membership_stark_register.rs` and `membership_standing.rs`. Proof: per
`docs/releases/v0.6.2.md`, a test network built only from merged code minted two members through the
member path on 2026-12-16; the services the mint needs are deployed and health-checked on the live
network, and no live mint through a packaged build has been recorded yet. Status: **Implemented and
wired**, pre-audit, not runtime-proven on the live network.
