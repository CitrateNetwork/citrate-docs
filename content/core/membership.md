---
title: Membership, setup, and your member token
codex_slug: /core/membership
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/onboarding/SetupBadge.tsx, src/onboarding/onboardingSteps.ts, src-tauri/src/lanes/l0/member_token_auto.rs, src/identity/memberTokenAuto.ts, src/identity/StarkMembershipCard.tsx, src/identity/starkRegister.ts, src/identity/pqMint.ts, src/wallet/pqCall.ts, src/surfaces/Wallet.tsx, src/setup/cards/money/account.ts, src-tauri/src/lanes/l0/membership_stark_register.rs, membership_standing.rs, docs/releases/v0.6.2.md to v0.6.6.md; citrate-identity src/sbt/eligibility.ts
surfaces: [CORE-identity, CORE-wallet, CORE-setup]
audited_against_sha: 3ec260d9
status: Implemented and wired (pre-audit) in Citrate Core 0.6.6. The member path was proven on a test network built from merged code (2026-12-16); this page does not claim a completed automatic member token on the live network
created: 2026-12-18T00:00:00Z
branch: docs/066-core-features
updated: 2026-12-22T00:00:00Z
author: Larry Klosowski
nav_order: 2.5
---

Your membership is recorded on the network as a member token, and the first mint also creates your member
account, the account that holds value on the current network. This page is for members setting up in
Citrate Core 0.6.6, and for anyone whose member token is taking a while.

## What it is

Membership setup in 0.6.6 is a small badge in the bottom-right corner of every page. It reads
**Membership** and how many of the seven steps are done (for example "Membership 3/7"). Click it to open the
steps; each one shows what Core reads for it now and offers the action that step needs. When every step is
done the badge disappears, and it comes back if a step needs you again (`src/onboarding/SetupBadge.tsx`).

The seven steps (`src/onboarding/onboardingSteps.ts`):

| Step | Done when |
|---|---|
| Signed in | you are signed in to your Citrate identity |
| Membership paid | your membership order is paid; if checkout is not open on your network, Core says so and nothing is charged |
| ID verified | your identity check is verified (optional, see below) |
| Member token | your member token is on the network, read from `MemberSBTv2` |
| Node enrolled | your node is enrolled as a block producer, see [run a node](/core/run-a-node) |
| Node bond | your node bond is on the network, read from `NodeGrantPool` |
| Producing blocks | the network shows blocks from your node's producer key |

**ID verification is optional.** You can sign in, pay for a membership, and run your node as a full node
without it. A paid membership that waits on your ID asks you to verify your ID before your node can produce
blocks. The member token, enrollment, and producing need a verified ID.

The member token is private by design. Your device makes a membership commitment, Citrate identity records
the commitment on the network once it has checked that you are a verified, adult, single person, and your
device then proves it holds a recorded commitment without saying which one. The token is sponsored, so the
network fee is paid for members.

The first mint also creates your **member account** on the network. Its ML-DSA-65 key is made and sealed on
this device, and your account key co-signs. On the current network, value is held by member accounts: Send
and Receive use it, and the token is minted to it, never to the device's own account key.

## How to use it

Since 0.6.4 Core makes the member token for you (`src-tauri/src/lanes/l0/member_token_auto.rs`):

1. **Sign in, pay, and verify your ID.** The badge shows each step's state.
2. **Approve linking your member account.** This is the only approval in the token path: a review of the
   call that binds your member account to your identity, as described in [approvals](/core/approvals).
3. **Core does the rest in the background.** It makes your membership identity, registers its public
   commitment with Citrate identity, waits for it to be recorded on the network, proves membership on this
   device (the secret never leaves it), and hands the finished mint to Citrate identity's relay, which sends
   it, sponsored. Relaying moves no authority: the proof binds the token to your member account, and you
   sign nothing for it.
4. **The step turns done** as soon as the token is on the network. Since 0.6.6 Core reads this from the
   network, and if sending the mint came back unclear it keeps checking and tells you when the token
   appears.

If the network has not caught up with your membership yet, Core says "Core could not confirm your
membership on the network yet; it will try again." and retries a couple of minutes later (0.6.5). Nothing is
sent until your membership checks out. If identity's relay is not available, the step asks for your
approval instead, and the mint card on the **Identity** tab of the account and staking tab on **Node** sends the mint from your own member
account, with the same review.

> **Screenshot pending.** New slots for the corner badge closed and open (`/core/setup-badge-066.png`,
> `/core/setup-badge-open-066.png`). The SHOTS lane lists finished images in its report.

## After the member token

- **Send** works from your member account. Before you have one, Send says that sending needs your member
  account.
- **Receive** shows your member account's address. Until the account exists on the network, no address is
  shown, because a send to it could not arrive.
- **Your node** can be bonded and enrolled: see [run a node](/core/run-a-node).
- **Recovery guardians** can be named for your member account: see
  [recovery guardians](/core/recovery-guardians).
- **Training rounds**: joining a round from the app is not available on the current network in 0.6.6; see
  [train together](/core/groups#train-together).

**Starter SALT and the faucet.** A card that asks Citrate identity for a one-time starter amount stays hidden
until Citrate identity offers it, and it is not offered on the live network at the time of writing. The faucet
is off during the soak; where Core used to offer it, it says "Faucet off during the soak. Member token, node
bond and enrollment are sponsored."

## Refusals and their reasons

When the mint or the registration is refused, the step says why in one sentence. Since 0.6.2 a refusal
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

- **Lost device keychain.** Your member account's ML-DSA-65 key is kept only in this device's keychain. If
  that is lost, the account and the membership minted to it cannot be recovered in Core 0.6.6, whatever else
  you have backed up. [Recovery guardians](/core/recovery-guardians) you name now are recorded for the
  recovery screen that arrives in a later update. Treat this device with care;
  see [keys and safety](/core/safety).
- **The token is slow.** Recording the commitment happens in batches and can take minutes. Core retries by
  itself; nothing is sent twice.
- **A reinstall.** Replacing a registered commitment after a reinstall is not offered in 0.6.6.
- **Verified before 0.6.2.** Some identity checks completed before 0.6.2 were not linked to a single
  person. If the card says your check is not linked, verify again.

## Source and verification

Badge and steps: citrate-core `src/onboarding/SetupBadge.tsx` and `src/onboarding/onboardingSteps.ts`.
Automatic member token: `src-tauri/src/lanes/l0/member_token_auto.rs` and `src/identity/memberTokenAuto.ts`.
The manual card: `src/identity/StarkMembershipCard.tsx` and `starkRegister.ts`; receipt wait:
`src/identity/pqMint.ts`. Eligibility: citrate-identity `src/sbt/eligibility.ts`.
Refusals: `src-tauri/src/lanes/l0/membership_stark_register.rs` and `membership_standing.rs`. Proof: per
`docs/releases/v0.6.2.md`, a test network built only from merged code minted two members through the
member path on 2026-12-16; the services the mint needs are deployed and health-checked on the live
network. Checked against citrate-core `3ec260d9` (0.6.6). Status: **Implemented and wired**, pre-audit; this
page does not claim a completed automatic member token on the live network.
