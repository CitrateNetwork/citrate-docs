---
title: Sign in with a passkey
codex_slug: /aa/tutorials/sign-in-with-a-passkey
tier: public
org_scope: ~
source_kind: authored
source: citrate-identity/src/auth/webauthn-routes.ts, citrate-identity/src/server.ts
surfaces: [AA-passkeys, SDK-JS-aa]
audited_against_sha: fe8f7b6
created: 2026-06-17T00:00:00Z
author: Citrate team
status: Specified
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

A passkey can sign you into Citrate Identity. A [hybrid account](/aa/passkeys) requires separate approval for every operation. This tutorial stops at a verified sign-in.

## 1. Start a sign-in

Use a registered OIDC client and a browser with a passkey enrolled at the issuer. First-party integrators should follow the [Identity SDK example](/sdks/identity) to configure a trusted signing-key pin, generate state and nonce, and retain the PKCE verifier.

Open the authorization URL in a secure browser context. Check the issuer before using your device's passkey. Choose the passkey option when offered and complete the authenticator prompt. Keep the credential on the authenticator.

## 2. Verify the session

On the registered callback, consume the saved state once and exchange the code using the original nonce and verifier. Reject mismatched state or an invalid token. First-party clients require both the ID token and its detached signature. Never ask the user to paste the token into your app.

## 3. Check the account binding

Use `userInfo` with the access token. Check that the subject matches the verified ID token. If an account is needed, read the authenticated `/aa/pq-account` binding. For an unbound identity, follow [membership setup](/core/membership). A UUID cannot identify the member's account.

A successful sign-in does not submit a transaction. For an approved transfer, see [member account requirements](/aa/contracts) and [operation receipts](/sdks/bundler).

## Source and verification

See `citrate-identity/src/auth/webauthn-routes.ts` and `src/server.ts` at `fe8f7b6`, plus the [SDK sign-in example](/sdks/identity).
