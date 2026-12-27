---
title: Guardians and social recovery
codex_slug: /aa/guardians
tier: public
org_scope: ~
source_kind: authored
source: citrate-core/src-tauri/src/lanes/l0/pq_guardians.rs, citrate-chain/contracts/src/aa/pq/PQAccount.sol
surfaces: [ID-guardians, SC-aa-guardian]
audited_against_sha: b382e6c6
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

A TOK1B member sets guardians **after account deployment**. Follow the [Core setup instructions](/core/recovery-guardians) for the supported release and its limits. Keep your current device keychain intact. A recovery phrase alone cannot restore the member's post-quantum key.

## From nomination to account configuration

Remove legacy Identity guardian nominations and Kernel module installation from new account flows. Core reads each guardian's signer pair from an active member account. A guardian contributes an ML-DSA-65 key hash and a secp256k1 co-signer. Their display name stays local.

Core prepares an account call to `rotate(Config)`. Review the proposed threshold, participants and waiting period before [approving](/core/approvals). On success the member address remains the same. Refresh the active configuration. The JS transfer helper for the original member configuration stops accepting that sender after the change.

## Read recovery state

| PQAccount reads | Meaning |
|---|---|
| `guardians()`, `guardianCosigners()` | Corresponding guardian key hashes and co-signers |
| `guardianThreshold()`, `recoveryDelay()` | Required approvals and waiting period in seconds |
| `pendingRecoveryHash()`, `recoveryExecuteAfter()` | Proposed configuration hash and earliest completion time |

The [account contract](/aa/contracts) requires at least two guardians for recovery, with both signatures from each participating guardian. The contract permits delays from 14 to 90 days. Core's setup uses 14 days. Existing keys can cancel an unexpected recovery during the delay.

Check the [release-specific recovery guide](/core/recovery-guardians) before assuming a replacement device can initiate recovery. Contract methods and app support can differ.

## Source and verification

See `citrate-core/src-tauri/src/lanes/l0/pq_guardians.rs` at `b382e6c6` and [PQAccount](https://github.com/CitrateNetwork/citrate-chain/blob/8588781c/contracts/src/aa/pq/PQAccount.sol).
