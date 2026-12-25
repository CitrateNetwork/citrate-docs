---
title: Membership, setup, and your member token
codex_slug: /core/membership
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/onboarding/SetupBadge.tsx, src/onboarding/onboardingSteps.ts, src-tauri/src/lanes/l0/member_token_auto.rs, src/identity/memberTokenAuto.ts, src/identity/StarkMembershipCard.tsx, src/identity/starkRegister.ts, src/identity/pqMint.ts, src/identity/mintRecovery.ts, src/wallet/pqCall.ts, src/surfaces/Wallet.tsx, src/setup/cards/money/account.ts, src-tauri/src/lanes/l0/membership_stark_register.rs, membership_standing.rs
surfaces: [CORE-identity, CORE-wallet, CORE-setup]
audited_against_sha: a3639360
status: Implemented, Citrate Core 0.6.9 alpha
created: 2026-12-18T00:00:00Z
branch: codex/core-069-guides
updated: 2026-12-25T00:00:00Z
author: Larry Klosowski
nav_order: 2.5
---

Open **Membership** in the lower-right corner of Core to see your progress. The badge tracks seven steps and disappears when all seven are complete. You can use Core and sync a node without completing them.

## Get your member token

1. **Signed in** confirms your [Citrate identity](/core/getting-started). Check that you are using the account you want to keep.
2. **Membership paid** confirms your order. If checkout is unavailable, Core cannot take a payment.
3. **ID verified** confirms that your identity check is complete. You can run a follower node without this step. A member token and block production require it.
4. For **Member token**, review the request to link your member account to your identity. Check the account and approve it if the details are correct.

If **Check pending mint** appears, use it to check the earlier request. Wait for a result before starting another mint.

If Core asks you to complete the mint, choose **Review mint below**, then **Prove membership and prepare mint**. Your device prepares a proof of membership. At **Approve this mint?**, check the account and network. Choose **Approve and send** if the details are correct, or **Cancel** to stop. A relay submits the proof and the network sponsors the fee.

The first token creates your [member account](/core/wallet). Its signing key lives in this device's keychain. Read [keys and safety](/core/safety) before changing devices.

## Finish node setup

Core checks enrollment, the bond, and block history separately.

| Step | When it completes |
|---|---|
| **Node enrolled** | The network has registered your node as a producer. |
| **Node bond** | The network has recorded the bond for your node. |
| **Block production** | The step changes to **Block observed** when the node is enrolled, caught up, and enabled, and a sampled block matches its key. |

Follow [Enroll as a producer](/core/run-a-node#enroll-as-a-producer) to complete these steps. To see whether production is enabled now, [check Production mode](/core/run-a-node#check-production). During the soak, the faucet is off. The network sponsors the member token, node bond and enrollment.

## If setup pauses

Core checks the network again if it cannot confirm your membership or the result of a submission. Leave the app open for a few minutes before trying again. There is no need to repeat payment.

| Message | Next step |
|---|---|
| Identity check not verified or expired | Open **Verify your identity** and complete the check. |
| Not confirmed as an adult | Membership requires an adult identity. Check the details you submitted. |
| Not linked to one person | Complete the additional identity check if asked. |
| Another account | Sign in with the account that already holds your membership. |
| Too many tries | Wait an hour before trying again. |
| Person revoked | Contact support about the withdrawn identity record. |
