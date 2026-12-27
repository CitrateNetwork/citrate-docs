---
title: Identity and the hybrid PQAccount
codex_slug: /sdks/identity
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-js/src/identity/client.ts, citrate-sdk-js/src/memory/client.ts, citrate-identity/src/server.ts
surfaces: [SDK-identity, SDK-wallet, SDK-gateway]
audited_against_sha: 7ae4531
status: Implemented
created: 2026-07-25T00:00:00Z
updated: 2026-12-27T05:50:00Z
branch: feat/tok1b-sdk-20261226
author: Citrate team
---

## First-party sign-in

For Citrate apps, the [JavaScript candidate](/sdks/js) verifies an RS256 ID token and a detached ML-DSA-65 signature over the same payload. The public key for ML-DSA-65 comes from a trusted build-time pin. Never obtain that pin from the token, its discovery document or the issuer's JWKS.

Use Node.js 24.7 or later. Provision `CITRATE_IDENTITY_PQ_PIN` from trusted release configuration as `kid:base64url-public-key`. Each public key decodes to 1,952 bytes. During rotation a second pin may follow a comma. Stop sign-in if the configured pin or detached signature is missing or invalid. Ordinary third-party OIDC clients can use their registered conventional flow separately.

### Sign in with OIDC (PKCE)

The relying party generates fresh random `state` and `nonce` values. Save them with the PKCE verifier in a short-lived server-side session. Register the exact redirect URI before use.

The JavaScript and Python defaults include `offline_access`. The SDKs request `prompt=consent` so Identity can issue a refresh token. For online-only access, pass a narrower `scopes` list such as `['openid', 'profile']`. For first-party ID tokens, `aud` must include your client ID. When there are multiple audiences, `azp` must identify your client. The same check applies whenever `azp` is present.

```typescript
import { randomBytes } from 'node:crypto';
import { identity, memory } from '@citratelabs/sdk';

function start(clientId: string, redirectUri: string) {
  const pqPin = process.env.CITRATE_IDENTITY_PQ_PIN;
  if (!pqPin) throw new Error('Missing trusted identity pin');
  const client = new identity.IdentityClient({ clientId, redirectUri, pqPin });
  const state = randomBytes(32).toString('base64url');
  const nonce = randomBytes(32).toString('base64url');
  const { url, pkce } = client.authorizeUrl({ state, nonce });
  return { url, client, state, nonce, codeVerifier: pkce.verifier };
}
```

Send only `url` to the browser. On callback, consume the saved session once. The following function takes the callback parameters and the trusted Memory gateway origin from server configuration.

```typescript
async function finish(
  saved: ReturnType<typeof start>, state: string, code: string, origin: string,
) {
  if (state !== saved.state) throw new Error('Unexpected sign-in state');
  const tokens = await saved.client.exchangeCode({
    code, nonce: saved.nonce, codeVerifier: saved.codeVerifier,
  });
  const { idToken, pqSignature } = tokens;
  if (!pqSignature) throw new Error('Missing verified signature');
  const gateway = new memory.MemoryClient({
    origin, session: { idToken, pqSignature },
  });
  return { tokens, gateway };
}
```

Keep both outputs on the server. The wire field `citrate_pq_sig` becomes `pqSignature` after verification. The Memory client sends the ID token and `X-Citrate-PQ-Sig` together. Use an HTTPS origin without user info, path, query or fragment. Do not set a separate `idToken` override.

Check that `tokens.refreshToken` is present before attempting refresh. If absent, start a new sign-in when the session expires. On refresh pass the previous subject to `client.refresh(refreshToken, tokens.claims.sub)`. Replace both token parts together and recreate the Memory client. Never log authorization codes, tokens, signatures or PKCE verifiers. The [Python candidate](/sdks/python) accepts `pq_pin` and exposes the verified pair through the token set.

### The embedded account

In TOK1B mode, read the hybrid PQAccount binding from `/aa/pq-account`. Once bound, the canonical `wallet_address` claim refers to that account. For an unbound identity, complete [enrollment in Core](/core/membership).

Remove UUID-derived address predictions and Kernel deployment permits from first-party enrollment. On TOK1B, the JavaScript method `IdentityClient.requestDeployPermit` and the Python method `IdentityClient.request_deploy_permit` both fail with `NotOnThisNetworkError` before sending an HTTP request. A direct request to the retired `/aa/enroll-validator` route returns HTTP 410. Disable the legacy flow in either case.

The identity signature authenticates a session. Operating the PQAccount requires a separate user-approved hybrid signature. Review the [account flow](/sdks/bundler) before enabling writes.

### Read claims and capabilities

Call `client.userInfo(tokens.accessToken)` for the current subject and entitlement capabilities. Check the subject against the signed-in session and evaluate the relevant [capability](/sdks/entitlements) before granting access.

## Source and verification

Review `src/identity/client.ts` and `src/memory/client.ts` in the JS candidate and `citrate_sdk/identity/client.py` in the Python candidate. The [Identity server](https://github.com/CitrateNetwork/citrate-identity/blob/fe8f7b6/src/server.ts) selects the account stack. See the [JS verifier](https://github.com/CitrateNetwork/citrate-sdk-js/blob/7ae4531/src/identity/jwt.ts) and [Python verifier](https://github.com/CitrateNetwork/citrate-sdk-python/blob/d050356/citrate_sdk/identity/jwt.py).
