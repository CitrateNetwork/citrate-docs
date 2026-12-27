---
title: Citrate Identity, the OIDC issuer
codex_slug: /aa/identity
tier: public
org_scope: ~
source_kind: authored
source: citrate-identity/src (server.ts, config.ts, siwe.ts, kyc.ts, kyc-engine.ts, entitlements.ts, identity-registry.ts, aa/, auth/)
surfaces: [ID-oidc, ID-kyc, ID-entitlement]
audited_against_sha: fe8f7b6
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

Citrate Identity is the OpenID Connect issuer for Citrate apps. A person can use a passkey, email and password, Google sign-in or a signed message where configured. For first-party integration, follow the [SDK sign-in guide](/sdks/identity) for paired token verification and the [passkey tutorial](/aa/tutorials/sign-in-with-a-passkey) for the browser flow.

## What it is

The service exposes discovery at `/.well-known/openid-configuration` and classical signing keys at `/jwks`. First-party clients verify a detached ML-DSA-65 signature with an independently pinned public key. A verified identity session can carry a canonical account address. Signing a [member operation](/aa/contracts) requires separate approval.

The subject can be a UUID or an EIP-55 address for Sign-In with Ethereum. In TOK1B mode, read the bound account from `/aa/pq-account`. The service never supplies a predicted Kernel address in this mode.

The service stores almost nothing about a person. It holds sign-in records, the set of addresses a person
has linked, and a VERI verification result that is a status and two dates, never the documents behind it.
Verification is done in-house by VERI, Citrate's own check (`src/kyc-engine.ts`). It is server-side
processing: the server decrypts the identity, document and face evidence to decide the case. Evidence is
sealed per case at rest, the biometric is destroyed once the decision is reached, and no outside vendor
holds the personal data. The OIDC service persists only the closed
`{status, verified_at, expires_at}` record and an opaque case reference. This follows the on-premise default
that holds across the network: the public ledger, and the authority in front of it, see only what they must.

## How to use it

You integrate Citrate Identity as a relying party.

1. Register your client and a redirect URI with the authority.
2. Read the discovery document and cache the JWKS:

   ```bash
   curl -s https://auth.citrate.ai/.well-known/openid-configuration
   curl -s https://auth.citrate.ai/jwks
   ```

3. Send the person to the authorization endpoint with PKCE and the scopes you need. Ask for `wallet` when
   you need the person's Citrate Keyring address, and `kyc` when you need their verification status. The
   access-tier claim rides under `openid`, so you do not request a scope for it:

   ```
   GET https://auth.citrate.ai/auth
       ?response_type=code
       &client_id=<your_client>
       &redirect_uri=<your_callback>
       &scope=openid%20wallet%20kyc
       &code_challenge=<S256>&code_challenge_method=S256
       &state=<state>&nonce=<nonce>
   ```

4. Check the returned state and exchange the code at `/token` with the original PKCE verifier. Verify issuer, audience, nonce and token lifetime. First-party clients must also verify the detached `citrate_pq_sig` against the pinned key and retain it with its ID token.
5. Read claims from the ID token, or call `/userinfo` with the access token. Claims are recomputed on every
   `/userinfo` call, so a verification that was revoked or that expired after the token was minted shows up
   on the next read, not stale at mint time.

## Reference

Scopes and the claims they release, defined in `citrate-identity/src/config.ts`:

| Scope | Claims |
|---|---|
| `openid` | `sub`, `https://citrate.ai/entitlement` |
| `profile` | `name`, `email`, `email_verified` |
| `wallet` | `wallet_address`, `wallet_bound`, `wallets`, `signing_method` |
| `kyc` | `kyc_status`, `kyc_verified_at`, `kyc_expires_at` |
| `offline_access` | (enables refresh tokens) |

The `https://citrate.ai/entitlement` claim rides under `openid`, always granted, rather than behind its own
scope, so every relying party receives the access tier without asking for it (`src/config.ts`, `claims`
block). It is minted only when the principal is on the entitlements roster; when absent the relying party
falls back to the public tier.

Claim shapes, derived in `findAccount` (`src/config.ts`) and `src/aa/wallet-claims.ts`:

| Claim | Meaning |
|---|---|
| `sub` | the subject: a lowercase UUID, or an EIP-55 address for a SIWE sign-in |
| `email` | present for accounts that carry an email (email and password, Google) |
| `email_verified` | whether that email has been proven, gating any entitlement keyed on it |
| `wallet_address` | Canonical account address when available. In TOK1B mode the bound PQAccount becomes canonical. |
| `wallet_bound` | Require `true` and check the binding and active account before directing funds to an address. |
| `wallets` | every address the person has linked, primary first, capped at ten per identity |
| `signing_method` | the most recent successful sign-in method (`siwe`, `passkey`, `email-pw`, `google`) |
| `https://citrate.ai/entitlement` | the access-tier grant, `{ tier, orgId, citrateRole?, milestone?, expiresAt? }`, resolved by `resolveEntitlementClaim` (`src/entitlements.ts`); present only for a principal on the roster |

Sign-in routes mounted in `src/server.ts`:

| Route | Method | What it does |
|---|---|---|
| `/siwe/challenge` | GET | issues a fresh nonce for a message-signing sign-in (`src/siwe-routes.ts`) |
| `/siwe/verify` | POST | verifies an EIP-4361 message and signature |
| `/auth/password/register`, `/auth/password/login` | POST | email and password, Argon2id hashing (`src/auth/password-routes.ts`) |
| `/auth/webauthn/*` | POST | passkey enrollment and sign-in (`src/auth/webauthn-routes.ts`) |
| `/auth/google/start`, `/auth/google/callback` | GET | Google sign-in, mounted only when both `CITRATE_AA_GOOGLE_CLIENT_ID` and the matching secret are set (`src/auth/google-routes.ts`) |
| `/identity/:sub/wallets*` | GET, POST, DELETE | link, list, and unlink addresses for an identity, gated to the caller's own subject (`src/identity-registry.ts`) |
| `/aa/pq-account` | GET | Read the signed-in member's PQAccount binding, deployment status and configuration information |
| `/faucet/starter` | GET | Read starter SALT status without claiming funds |
| `/aa/enroll-validator` | POST | Legacy Kernel creation returns HTTP 410 in PQ mode |
| `/kyc/_set`, `/kyc/_revoke` | POST | the VERI decision webhook that records or revokes a verification, guarded by a shared secret (`src/kyc-routes.ts`) |
| `/logout`, `/sessions/events` | POST, GET | revoke a session and stream logout events |

### Verification status, Implemented

The `kyc` scope releases `kyc_status`, with `kyc_verified_at` and `kyc_expires_at`. The stored status is one
of `verified`, `pending`, or `revoked` (`KycStatus` in `src/kyc.ts`); `/userinfo` computes two more from the
record, so a relying party can also read `expired` (a verified record whose `expires_at` has passed) or
`none` (no record at all). A person reaches `verified` after a VERI check; once `expires_at` passes the same
record reads as `expired` and prompts a re-check. The stored record is a closed type: a status, two dates,
and an opaque case reference, and nothing else. There is no field where a name, a document, or an identifier
could be added.

VERI is Citrate's in-house verification. It processes evidence server-side and keeps it sealed at
rest. The engine (`src/kyc-engine.ts`) decides a captured case with
no outside call: it unseals the per-case evidence, runs the liveness and 1:1 face-match
analyzers, the document OCR and MRZ check, and the in-house sanctions screener, then destroys the biometric
immediately and records only the decision. It fails closed: with no model backend a case routes to human
review, never to an auto-`verified`. The engine wiring and operator runbook are gated to operators and are
not on this page. A relying party consumes only the claim shapes above. See
[compliance](/enterprise/compliance) for the verification posture.

### Entitlement claim, Implemented

Citrate Almanac decides which gated pages a request may read from the `https://citrate.ai/entitlement` claim,
which names a caller's access tier. The identity service mints it: `resolveEntitlementClaim`
(`src/entitlements.ts`) looks the principal up in the entitlements roster (a Postgres table keyed on `sub`,
`wallet`, or a verified `email`) and returns `{ tier, orgId, citrateRole?, milestone?, expiresAt? }`, which
rides in the token under `openid`. The tiers are `public`, `commercial`, `commercial.kyc`, `academic`, and
`confidential`. Resolution is fail-safe and KYC-gated: an absent or expired grant mints no claim and the
relying party falls back to public; a role-bearing principal (admin, auditor, exec) is authorized by the
roster without a KYC check; an unverified consumer keeps `public` and `commercial`, a `commercial.kyc` grant
collapses to `commercial`, and the higher `academic` and `confidential` tiers require a verified VERI check.
Passing VERI auto-grants the `commercial.kyc` baseline if the principal has no grant yet
(`grantKycBaseline`). When no database is configured the service mints no entitlement claim at all. No secret
ever rides in any tier.

See [entitlements](/sdks/entitlements) for local authorization. The SDK does not treat an arbitrary role string as permission to read confidential content.

## Failure modes

- **A stale token after revocation.** Claims are recomputed on each `/userinfo` call, so a relying party
  that re-reads `/userinfo` sees a revocation or expiry promptly. A relying party that trusts only the
  original ID token for the token's full lifetime will lag; re-read for anything verification-sensitive.
- **Unsafe production configuration.** At boot the service runs `assertProductionConfig` (`src/config.ts`).
  In production it refuses to start if the cookie keys are the development default or shorter than 32
  characters, if the issuer or origins point at localhost, or if the database or session store is unset. It
  fails closed rather than starting in a weak state.
- **Account-abstraction environment unset.** When the account-abstraction environment is not configured,
  `wallet_address` is simply omitted rather than guessed. A relying party should treat the claim as
  optional.
- **Secrets.** No client secret, cookie key, signing key, webhook secret, or vendor credential appears in
  Citrate Almanac. They live in operator environment only.

## Access and canon

Public. The OIDC issuer and the claim shapes are what a relying party needs to integrate, and they are
standard. The verification internals are gated to operators. The `https://citrate.ai/entitlement` claim is
minted by the authority and the tier meanings are public, while the roster of who holds which tier is not.
VERI is Citrate's in-house, server-side verification. Node and consensus code do not check identity.
After a decision Citrate keeps the verification result, and any retained evidence stays sealed at rest.

## Source and verification

| Surface | Source | Status |
|---|---|---|
| OIDC issuer, routes, boot checks | `citrate-identity/src/server.ts`, `src/config.ts` | Implemented (pre-audit) |
| SIWE sign-in | `citrate-identity/src/siwe.ts`, `src/siwe-routes.ts` | Implemented (pre-audit) |
| Keyring address-claim derivation | `citrate-identity/src/aa/wallet-claims.ts` | Implemented (pre-audit) |
| Verification status and record | `citrate-identity/src/kyc.ts`, `src/kyc-pg.ts`, `src/kyc-routes.ts` | Implemented (pre-audit) |
| VERI verification engine | `citrate-identity/src/kyc-engine.ts` | Implemented (pre-audit) |
| Identity to address registry | `citrate-identity/src/identity-registry.ts` | Implemented (pre-audit) |
| `https://citrate.ai/entitlement` claim | `citrate-identity/src/entitlements.ts`, `src/config.ts` | Implemented (pre-audit) |

The [Identity server](https://github.com/CitrateNetwork/citrate-identity/blob/fe8f7b6/src/server.ts) selects the account mode and registers the member routes. Check deployment configuration before assuming a sign-in method or service is enabled.
