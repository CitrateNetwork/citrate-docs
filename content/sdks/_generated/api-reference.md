---
title: SDK API reference (generated)
codex_slug: /sdks/api-reference
tier: public
org_scope: ~
source_kind: transcluded
source: scripts/gen-api-refs.mjs
status: Implemented
created: 2026-07-26T00:00:00Z
author: generated
branch: main
---

These selected symbols and CLI help come from the **unreleased TOK1B candidates**
listed below. See [Identity](/sdks/identity), [entitlements](/sdks/entitlements),
[JavaScript](/sdks/js), [Python](/sdks/python) and the [Rust CLI](/chain/cli) for usage.
Legacy wallet predictions require a compatible older factory. Use the member helpers for TOK1B.

Sources: `citrate-sdk-js@7ae4531`, `citrate-sdk-python@d050356`.

## JavaScript, @citratelabs/sdk

### identity

| Symbol | Kind | Summary |
|---|---|---|
| `generateVerifier` | function | A 43-char base64url verifier (256 bits of entropy) |
| `challengeFromVerifier` | function | S256 challenge for a verifier |
| `verifyIdToken` | function | Verify an OIDC ID token and return its (now-trusted) claims |
| `SiweVerifyResult` | type | Result of `siweVerify` |
| `buildSiweMessage` | function | Build the EIP-4361 message the authority verifies |
| `IdentityClient` | class | Authenticate users and verify paired first-party grants |

### aa

| Symbol | Kind | Summary |
|---|---|---|
| `deriveMemberAccount` | function | Predict a fresh threshold-one hybrid member with zero user salt on the active book |
| `MemberRpc` | type | Resolve JSON-RPC results, throw on transport or RPC errors, and preserve supplied headers |
| `MemberReceiptRecovery` | interface | A single inclusive range on the caller's trusted TOK1B RPC |
| `inspectMemberAccount` | function | Check both offline CREATE2 prediction and the on-chain factory |
| `sendMemberTransfer` | function | Transfer SALT between deployed member accounts |
| `memberReceipt` | function | Look up the exact operation with optional bounded recovery from the TOK1B EntryPoint |

### memory

| Symbol | Kind | Summary |
|---|---|---|
| `MemoryClient` | class | REST client over one citrate-memories gateway |
| `OrgMemory` | class | Per-org, per-repo read/write surface |
| `MemoryTool` | type | The canonical memory tool names served over MCP |
| `ByomMemoryClient` | class | BYOM client: JSON-RPC to `POST /mcp/u/:sub` |

### Legacy identity wallets

| Symbol | Kind | Summary |
|---|---|---|
| `UserId` | type | A 0x-prefixed 32-byte hex user id (the raw stable identifier the factory salts with) |
| `uuidToUserId` | function | Derive the raw 32-byte AA userId from an OIDC subject UUID |
| `addressToUserId` | function | Left-pad a 20-byte EOA address to a 32-byte AA userId (SIWE-keyed principals) |
| `predictWalletAddress` | function | Predict the counterfactual smart-wallet address for a userId |
| `verifyWalletAddressOnChain` | function | Verify the locally-predicted address against the on-chain factory (ground truth) |
| `DeployPermit` | interface | Legacy factory deployment permit |

### entitlements

| Symbol | Kind | Summary |
|---|---|---|
| `TIERS` | const | The five tiers the authority mints (mirrors citrate-identity `TIERS`) |
| `CapabilitySet` | interface | Capabilities available to a principal |
| `DEFAULT_CAPABILITIES` | const | The canonical default tier→capability map |
| `ROLE_CAPABILITIES` | const | Additional capabilities granted to explicitly recognized roles |
| `normalizeTier` | function | Normalize an entitlement tier value at the trust boundary |
| `EntitlementClaimLike` | interface | The minimal shape of the entitlement claim this module reads |
| `capabilities` | function | Resolve the baseline capabilities for a tier |
| `capabilitiesForClaim` | function | Resolve a claim's capability set WITHOUT applying expiry |
| `resolveCapabilities` | function | Resolve a claim's FULL capability set, honouring `expiresAt` |
| `can` | function | Whether a claim grants a capability |

### gateway

| Symbol | Kind | Summary |
|---|---|---|
| `GatewayClient` | class | Call hosted inference through the OpenAI-compatible gateway |

## Python, citrate-labs-sdk

### citrate_sdk.identity.pkce

| Symbol | Kind | Summary |
|---|---|---|
| `generate_verifier` | def | A 43-char base64url verifier (256 bits of entropy) |
| `challenge_from_verifier` | def | Derive the S256 challenge from a PKCE verifier |
| `Pkce` | class | PKCE verifier and challenge |
| `create_pkce` | def | Create a verifier and its S256 challenge |

### citrate_sdk.identity.jwt

| Symbol | Kind | Summary |
|---|---|---|
| `IdTokenError` | class | ID token verification failure |
| `verify_id_token` | def | Verify an OIDC ID token and return its (now-trusted) claims |

### citrate_sdk.identity.client

| Symbol | Kind | Summary |
|---|---|---|
| `IdentityError` | class | Identity client request failure |
| `build_siwe_message` | def | Build the EIP-4361 message citrate-identity verifies |
| `TokenSet` | class | Verified tokens with the detached signature for a first-party grant |
| `UserInfo` | class | User profile returned by the identity provider |
| `IdentityClient` | class | Authenticate users and verify paired first-party grants |

### citrate_sdk.memory

| Symbol | Kind | Summary |
|---|---|---|
| `MemoryError` | class | Memory client or gateway failure |
| `OrgMemory` | class | Per-org, per-repo read/write surface |
| `MemoryClient` | class | REST client over one citrate-memories gateway |
| `ByomMemoryClient` | class | BYOM client: JSON-RPC to `POST /mcp/u/:sub` |

### Legacy Python wallets

| Symbol | Kind | Summary |
|---|---|---|
| `WalletPredictionError` | class | Legacy wallet address prediction failure |
| `uuid_to_user_id` | def | keccak256(utf8(lowercase(uuid))) / matches the authority's wallet-claims.ts |
| `address_to_user_id` | def | Left-pad a 20-byte EOA to a 32-byte AA userId (SIWE-keyed principals) |
| `predict_wallet_address` | def | Predict the counterfactual smart-wallet address for a userId |
| `verify_wallet_address_on_chain` | def | Verify the local prediction against the on-chain factory (ground truth) |

### citrate_sdk.entitlements

| Symbol | Kind | Summary |
|---|---|---|
| `CapabilitySet` | class | Capabilities available to a principal |
| `normalize_tier` | def | Fail-safe: unknown/garbage/non-str collapses to `public` |
| `capabilities` | def | Resolve the baseline capabilities for a tier |
| `capabilities_for_claim` | def | Resolve a claim's capability set WITHOUT the truthiness bypass |
| `resolve_capabilities` | def | Resolve a claim's full capability set, honouring `expiresAt` |
| `can` | def | Whether a claim grants a capability |

### citrate_sdk.gateway

| Symbol | Kind | Summary |
|---|---|---|
| `GatewayError` | class | Failure reported by the inference gateway client |
| `GatewayClient` | class | Call hosted inference through the OpenAI-compatible gateway |

## Command line

### citrate (Python)

```text
usage: citrate [-h] {doctor,contract,wallet,entitlement,gateway} ...

Citrate SDK command line

positional arguments:
  {doctor,contract,wallet,entitlement,gateway}
    doctor              Check RPC chain, genesis and node identity
    contract            Print the vendored federation contract as JSON
    wallet              Embedded smart-account wallet helpers
    entitlement         Entitlement capabilities
    gateway             Inference gateway

options:
  -h, --help            show this help message and exit
```
