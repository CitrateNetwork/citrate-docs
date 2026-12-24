---
title: Recovery guardians for your member account
codex_slug: /core/recovery-guardians
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/wallet/GuardiansCard.tsx, src/wallet/guardians.ts, src-tauri/src/lanes/l0/pq_guardians.rs; citrate-chain contracts/src/aa/pq/PQAccount.sol
surfaces: [CORE-wallet]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 5.5
---

Choose two to five trusted members to help recover your member account. You decide how many must agree. Setting guardians is optional.

**Keep your current device keychain intact.** Core 0.6.8 lets you choose guardians and stop a recovery. It cannot start a recovery from a replacement device. A recovery phrase alone cannot restore your member account key. See [keys and safety](/core/safety).

## Choose guardians

1. Finish [membership setup](/core/membership) so your member account exists on the network.
2. Open **Node › `Wallet` › Identity**. Under **Recovery guardians**, choose **Set up guardians**.
3. Ask each guardian to open the same card in Core and use **Copy** under **Your guardian address**. Confirm the address with them before entering it. Optional names stay on this device.
4. Set **Needed to recover**. Choose at least two and no more than the number of guardians. With three guardians, the default is two. That lets one person be unavailable.
5. Choose **Review setup**. Check every address and the number of approvals needed, then approve the sponsored request. The card shows the saved threshold.

Use **Change guardians** to update your choices. If an address is refused, ask the person to confirm that their individual member account is active and that they copied their guardian address.

## Stop an unexpected recovery

A recovery has a 14-day waiting period. The guardians card shows the date it can finish. If you did not request it, choose **Stop recovery** on your current device before that date.
