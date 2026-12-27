---
title: Entitlements and capabilities
codex_slug: /sdks/entitlements
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-js/src/entitlements/capabilities.ts
surfaces: [SDK-entitlements]
audited_against_sha: e8582dd
status: Implemented
created: 2026-07-25T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-27T00:00:00Z
---

After [sign-in](/sdks/identity), read the verified `https://citrate.ai/entitlement` claim. The JavaScript and Python clients map the tier to specific capabilities. Keep service-specific checks, including required KYC status, separate.

## What it is

| Tier | Default capabilities |
|---|---|
| `public` | None |
| `commercial`, `commercial.kyc` | Ecosystem transactions and gateway keys |
| `academic` | The commercial capabilities plus academic data |
| `confidential` | All four, including confidential documents |

Unknown tiers normalize to `public`. Missing and expired claims grant no capabilities. A `citrateRole` value alone grants nothing extra. Both SDKs ship an empty role allowlist. Check expiry with `can` each time you authorize an action.

## How to use it

Given `claim` from the verified session, use the capability names for your language.

```typescript
import { entitlements } from '@citratelabs/sdk';

entitlements.normalizeTier('made-up');                        // "public", unknown never escalates
entitlements.capabilities('commercial.kyc').ecosystemTx;      // true
entitlements.capabilities('commercial.kyc').confidentialDocs; // false

// can() checks expiry before resolving the capability.
entitlements.can(claim, 'confidentialDocs');
```

```python
from citrate_sdk import entitlements

entitlements.normalize_tier("made-up")                        # "public"
entitlements.capabilities("commercial.kyc").ecosystem_tx      # True
entitlements.capabilities("commercial.kyc").confidential_docs # False
entitlements.can(claim, "confidential_docs")
```

## Reference

`normalizeTier` and `normalize_tier` accept a raw tier. `capabilities` maps a tier to its defaults. `can` checks a claim and its `expiresAt` timestamp in epoch milliseconds. Use the latter when authorizing a request. A valid capability does not guarantee sponsorship, account deployment or service availability.

## Source and verification

Compare `citrate-sdk-js/src/entitlements/capabilities.ts` and `citrate-sdk-python/citrate_sdk/entitlements.py` for the default matrices and expiry checks.
