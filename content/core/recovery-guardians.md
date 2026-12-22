---
title: Recovery guardians for your member account
codex_slug: /core/recovery-guardians
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/wallet/GuardiansCard.tsx, src/wallet/guardians.ts, src-tauri/src/lanes/l0/pq_guardians.rs; citrate-chain contracts/src/aa/pq/PQAccount.sol
surfaces: [CORE-wallet]
audited_against_sha: 3ec260d9
status: Implemented and wired (pre-audit), Citrate Core 0.6.4 and later. Setting guardians is in the app; starting a recovery from a new device is not in 0.6.6
created: 2026-12-22T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 5.5
---

Recovery guardians are other members you trust to help recover your member account if this device is lost.
This page is for members deciding whether to name guardians, and how. It is optional and not part of setup.
What the member account is, and why its key lives on this device, is covered in
[keys and safety](/core/safety).

## What it is

Your member account's ML-DSA-65 key is kept only in this device's keychain. Since 0.6.4 you can name two to
five other members as guardians on your member account, in one approval. A recovery needs enough of them to
sign, waits 14 days, and can be stopped from this device during that time.

**What is not in 0.6.6.** There is no screen yet to start a recovery from a new device. The card says:
"Starting a recovery from a new device arrives in a later Core update. The guardians you set now are the ones
who will be able to approve it." Until then, a lost device keychain still means a lost member account.

## How to use it

1. Get your member token first. Guardians can be added only once your member account is on the network.
2. Open the **Identity** tab of the account and staking tab on **Node** and find **Recovery guardians · optional**. Choose **Set up guardians**.
3. Enter each guardian's member account address. They find it on their own guardians card, under **Your
   guardian address**, with **Copy**. You can give each a name; names stay on this device only (up to 40
   characters).
4. Choose how many are **Needed to recover**: from 2 of N up to N of N. The default is 2 for two or three
   guardians, and a majority for four or five.
5. Choose **Review setup**. Citrate's sponsor pays the network fee, and you approve once with this device.
6. The card then reads "N of M guardians set". **Change guardians** works the same way.

If a recovery of your account is ever started, the card shows a red notice with the date it could finish and
a **Stop recovery** button. If you did not ask your guardians for this, stop it.

> **Screenshot pending.** A new slot for the guardians card set up
> (`/core/recovery-guardians-066.png`). The SHOTS lane lists finished images in its report.

## Reference

| Item | Value |
|---|---|
| Guardians | 2 to 5 other members, named by member account address |
| Needed to recover | at least 2; a single guardian can never start a recovery |
| Waiting period | 14 days, fixed in Core (the contract allows 14 to 90) |
| Stopping a recovery | this device's current keys, during the waiting period |
| What a guardian holds | nothing new: Core uses the key pair the guardian's own Core already bound on the network |
| What the network stores | key hashes and addresses only; no names or contact details |
| Signing | one member account call (`rotate`), reviewed and approved in the Signature Ceremony, fee sponsored |

## Design rationale

A post-quantum account cannot be recovered from a seed phrase alone, because its key is made and sealed on the
device. Guardians give that account a way back without a custodian. Requiring at least two guardians means no
single person can take the account, and the 14-day wait gives you time to stop a recovery you did not start.
Using each guardian's existing member key means nothing new has to be sent to them or stored for them.

## Failure modes

- **"Your member account is created with your membership mint."** Get your member token first.
- **A guardian's address is refused.** Their member account is not on the network yet, or it is not a
  single-person member account. Ask them to finish their own setup.
- **"Recovery guardians are not available on this network."** The network in use does not have the member
  account contracts.
- **Device lost before the recovery screen ships.** In 0.6.6 the member account cannot yet be recovered from a
  new device, even with guardians set.

## Source and verification

citrate-core `src-tauri/src/lanes/l0/pq_guardians.rs` (limits, defaults, the 14-day delay, labels on device),
`src/wallet/GuardiansCard.tsx` and `src/wallet/guardians.ts` (card text and the "Lost a device?" note). The
contract rules come from citrate-chain `contracts/src/aa/pq/PQAccount.sol` as summarised in
`pq_guardians.rs`. Checked against `3ec260d9` (0.6.6). Status: **Implemented**, pre-audit.
