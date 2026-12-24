---
title: Which parts of Core use post-quantum cryptography?
codex_slug: /security/post-quantum
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/lanes/l9/{update_pq_sig,update_commands,tls_provider,pqc_seal}.rs, src-tauri/src/update_policy.rs, src-tauri/src/lanes/l4/groups_history.rs, src/surfaces/groups/shareCopy.ts
surfaces: [SEC-posture, CORE-updater, CORE-groups]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-24T00:00:00Z
branch: codex/core-068-illustrated-guides
author: Citrate team
nav_order: 2
---

Citrate Core 0.6.8 uses post-quantum signatures to verify app updates and hybrid key establishment for selected connections and local records. Start by identifying the data you want to protect and where it travels.

## What does Core protect?

| Surface | How it works | What to check |
|---|---|---|
| [In-app updates](/core/updates) | Core checks the installer with its pinned updater key. It also requires Ed25519 and ML-DSA-65 signatures covering the version, platform, and SHA-512 file digest. | Core verifies the minimum version policy separately. For a manual Windows install, [compare the checksum](/core/install#windows) before opening the unsigned installer. |
| Connections from Core's Rust HTTPS clients | The clients offer TLS 1.3 with X25519 and ML-KEM-768 together as their first choice. | A server can select a classical fallback. Check what each endpoint negotiated. |
| [Group chat history](/core/groups) on this device | Core uses ML-KEM-768 and X25519 together to protect the keys for new history files. | Anyone with the link can read a file [shared directly from disk in chat](/core/groups#share-a-file). |

[NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) defines ML-DSA for digital signatures. [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) defines ML-KEM for establishing shared keys. If your deployment requires FIPS 140-3 validation, match the exact module, version, and operating environment to a [validation certificate](https://csrc.nist.gov/projects/cryptographic-module-validation-program/validated-modules). A listing on NIST’s [modules in process](https://csrc.nist.gov/projects/cryptographic-module-validation-program/modules-in-process) page means review is still in progress.

## How do I plan a migration?

1. Start a [cryptographic inventory](https://pages.nist.gov/nccoe-migration-post-quantum-cryptography/FAQ/). For each connection, stored record, and signed package, record the owner, software version, algorithm, and dependencies. Leave secret material out.
2. Prioritize data that must stay confidential for years and devices that take a long time to replace.
3. Test one change on a spare device. Check compatibility, record any fallback, and verify that operators can still open existing records. Document how to reverse the configuration change before expanding the rollout. See [NIST's migration planning guidance](https://csrc.nist.gov/pubs/cswp/39/upd1/considerations-for-achieving-crypto-agility/final).

Before replacing a member's computer, review [account recovery](/core/safety). The recovery phrase alone cannot restore the member's ML-DSA-65 key.

## Implementation references

Core 0.6.8 implements these checks in the [update verifier](https://github.com/CitrateNetwork/citrate-core/blob/61de002a77287f1637209adb7f3186442e3adebc/src-tauri/src/lanes/l9/update_pq_sig.rs), [TLS provider](https://github.com/CitrateNetwork/citrate-core/blob/61de002a77287f1637209adb7f3186442e3adebc/src-tauri/src/lanes/l9/tls_provider.rs), and [local storage code](https://github.com/CitrateNetwork/citrate-core/blob/61de002a77287f1637209adb7f3186442e3adebc/src-tauri/src/lanes/l9/pqc_seal.rs).
