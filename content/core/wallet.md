---
title: Your member account and staking in Citrate Core
codex_slug: /core/wallet
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/surfaces/Wallet.tsx, src/wallet/pqCall.ts, src/wallet/nodeGrant.ts, src/wallet/NodeGrantRow.tsx, src/wallet/StarterSaltCard.tsx, src/wallet/GuardiansCard.tsx, src/identity/StarkMembershipCard.tsx, src-tauri/src/faucet.rs, src/shell/store.ts
surfaces: [CORE-wallet]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 4.5
---

Open **Node › `Wallet`** to see your member account and node bond. Your first [member token](/core/membership) creates the account that holds SALT on the testnet. Check the network and account before sharing an address or approving a transfer.

## Receive SALT

Under **Overview**, select **Receive** and choose **Copy address**. If Core says **Not ready to receive yet**, follow the reason it gives. Wait for the member account to appear before asking anyone to send SALT.

## Send SALT

1. Check the liquid balance in **Overview**. The staked amount belongs to your node bond.
2. Choose **Send** and enter the recipient's address and amount.
3. Choose **Review & sign**. Compare the full address, amount, sending account and fee payer with what you intended. Decline the request if any detail differs.
4. Approve once, then open **Activity** to check the result.

If a previous send has an uncertain outcome, choose **Check again**. Wait for confirmation before attempting another transfer. **Activity** marks pending and failed transfers and identifies entries from previous networks.

## Check your node bond

**Staking** shows the node grant, stake and bond amount. The network can report the bond as bonded, unbonding, suspended or exited. The display refreshes about every 45 seconds. See [Run a node](/core/run-a-node) for enrollment and production.

## Manage identity

Open **Identity** for your membership token, linked accounts and registered agents. You can also [set up recovery guardians](/core/recovery-guardians). Protect the device keychain that holds your [member account key](/core/safety).
