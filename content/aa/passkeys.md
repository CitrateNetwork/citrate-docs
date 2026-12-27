---
title: Passkeys and hybrid accounts
codex_slug: /aa/passkeys
tier: public
org_scope: ~
source_kind: authored
source: citrate-identity/src/server.ts, citrate-core/src-tauri/src/lanes/l0/pq_member_account.rs
surfaces: [AA-passkeys, SDK-JS-aa, SC-aa-validators, SC-aa-factory]
audited_against_sha: fe8f7b6
status: Specified
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

> On TOK1B, **passkey-only accounts are not yet available on chain 40204.** A passkey can authenticate an Identity session. It cannot sign a TOK1B member operation by itself.

## Sign-in and signing

1. A browser uses WebAuthn at [Citrate Identity](/aa/identity). The relying party verifies the returned session, including the detached signature for first-party clients.
2. Identity returns a bound member address when available. A new member completes [account setup](/core/membership) in Core. A sign-in alone cannot establish deployment.
3. Core prepares the intended account operation and requests sponsorship. After [user approval](/core/approvals), the member's ML-DSA-65 and secp256k1 keys authorize the operation. The service's token signature and the account signatures have separate purposes.
4. The [bundler](/sdks/bundler) returns a UserOperation hash. Match the receipt before reporting an outcome.

## Migrate a passkey-based integration

| Earlier Kernel flow | TOK1B replacement |
|---|---|
| UUID-derived CREATE2 prediction | [Bound account](/sdks/identity) and [factory verification](/aa/contracts) with the initial key configuration |
| Validator enrollment permit | First deployment through Core |
| WebAuthn-only operation signature | Hybrid member approval |
| Category-based sponsor payload | [Verifying paymaster](/aa/paymaster) |
| Guardian nomination during enrollment | [Guardian configuration](/aa/guardians) after deployment |

Keep Kernel-specific helpers limited to development networks with their own verified deployments. The [sign-in tutorial](/aa/tutorials/sign-in-with-a-passkey) shows where browser authentication ends.

## Source and verification

See `citrate-identity/src/server.ts` at `fe8f7b6` and `citrate-core/src-tauri/src/lanes/l0/pq_member_account.rs` at `b382e6c6`.
