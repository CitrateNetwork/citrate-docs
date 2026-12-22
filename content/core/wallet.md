---
title: Your member account and staking in Citrate Core
codex_slug: /core/wallet
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/surfaces/Wallet.tsx, src/wallet/pqCall.ts, src/wallet/nodeGrant.ts, src/wallet/NodeGrantRow.tsx, src/wallet/StarterSaltCard.tsx, src/wallet/GuardiansCard.tsx, src/identity/StarkMembershipCard.tsx, src-tauri/src/faucet.rs, src/shell/store.ts
surfaces: [CORE-wallet]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6. Rows marked by network depend on the contracts in the current address book
created: 2026-12-22T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 4.5
---

The account and staking tab on **Node** shows your member account, your node bond, what you sent, and your identity on the
network. This page is for members who want to send, receive, check their bond, or find the membership and
guardian cards in Citrate Core 0.6.6. Getting your member token is covered in [membership](/core/membership).

## What it is

On this network value is held by your **member account**, which your first member token creates. Its
ML-DSA-65 key is made and sealed in this device's keychain, and your account key co-signs. The tab reads
every number from the network; the header shows which endpoint it read from.

It has four tabs: **Overview**, **Staking**, **Activity**, and **Identity**.

![Node, the account and staking tab: the member account, balance, Send, and Receive.](/core/app-wallet.png)

## How to use it

**Overview.**

- The tiles show your liquid balance and what is staked. Before your member account exists the balance tile
  says there is no member account yet and that the device's own account key holds no SALT on this network. The wSALT tile reads "not
  available yet".
- **Send.** Enter the address and amount, then choose **Review & sign**. A review opens with the send decoded
  into plain terms: how much, from your member account, to whom, and who pays the network fee. For members
  the fee is sponsored. Approving signs once with your account key and this device's member key. Send is off,
  and says why, until your member account exists on the network.
- If an earlier send has no confirmed outcome yet, Send waits and offers **Check again**, so the same send is
  not made twice.
- **Receive** shows your member account address with **Copy address**, or says "Not ready to receive yet" with
  the reason. Core shows an address only when a send to it can arrive.
- During the soak the faucet card reads "Faucet off during the soak. Member token, node bond and enrollment
  are sponsored."

**Staking.** On the current network the tab shows your node bond as the network records it in
`NodeGrantPool`: **Node grant**, **Node stake** (`NodeGrantPool.stakeOf`), and the bond size. It is read again
about every 45 seconds. A bond can read bonded, unbonding, suspended, or exited. Bonding and enrolling your
node are covered in [run a node](/core/run-a-node).

**Activity.** Your transactions, with failed and pending ones marked. Transactions from an earlier network are
labelled with that network's genesis.

**Identity**, in order:

1. Your membership token and its on-chain emblem, or a line saying it mints with a paid membership.
2. The other accounts you linked.
3. The membership card, where the relay fallback for the member token appears; see
   [membership](/core/membership).
4. **Recovery guardians**; see [recovery guardians](/core/recovery-guardians).
5. **Registered agents**, and a note on verifiable identity proofs.

> **Screenshot pending.** New slots for the Staking tab with the node bond
> (`/core/wallet-staking-066.png`) and the Identity tab with the guardians card
> (`/core/wallet-identity-066.png`). The SHOTS lane lists finished images in its report.

## Reference

| Item | Source of the number |
|---|---|
| Liquid balance | the network, for your member account |
| Node bond | `NodeGrantPool` on the current network |
| Activity | the network, for your accounts |
| Membership token | `MemberSBTv2` on the current network; see [membership](/core/membership) |
| Faucet card | the faucet's status, read live |

## Design rationale

Every send is reviewed in decoded form and signed once, so a send you did not read cannot leave. A send with
no confirmed outcome blocks the next one, because retrying an unconfirmed send is how money is sent twice.
The tab shows no address until a send to it can arrive, so nobody is given an address that loses funds.

## Failure modes

- **"Sending needs your member account."** Get your member token first; see [membership](/core/membership).
- **"Your member account is not on the network yet."** Wait for the token step to finish, then try again.
- **An earlier send has no confirmed outcome.** Choose **Check again**; Send stays held until it resolves.
- **The Receive card says the key has no recovery in this version.** That line predates guardians (0.6.4).
  Guardians can be named on the Identity tab; the screen to start a recovery is not in 0.6.6.

## Source and verification

The tab: citrate-core `src/surfaces/Wallet.tsx`. Send, review, and Receive: `src/wallet/pqCall.ts` and
`src/shell/store.ts`. Node bond: `src/wallet/nodeGrant.ts` and `src/wallet/NodeGrantRow.tsx`. Faucet note:
`src-tauri/src/faucet.rs`. Checked against `3ec260d9` (0.6.6). Status: **Implemented**, pre-audit.
