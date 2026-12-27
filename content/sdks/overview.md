---
title: SDKs overview
codex_slug: /sdks/overview
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-js/package.json, citrate-sdk-python/pyproject.toml, citrate-sdk-marketplace/package.json, citrate-chain/contracts/addresses/40204.json
surfaces: [SDK-overview]
audited_against_sha: 7ae4531
status: Implemented
created: 2026-07-29T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-27T05:50:00Z
---

## Choose a package for TOK1B

The testnet changed genesis on 11 December 2026 and kept chain ID `40204`. An older SDK can connect and read a balance while using the wrong contract addresses. Verify [block zero](/chain/genesis) before trusting the result.

These **unreleased candidates** target TOK1B. Build from a reviewed candidate checkout or install its verified artifact. Check the version in your lockfile. A plain registry install can still select an earlier network.

| Package | Candidate | Use it for |
|---|---|---|
| [`@citratelabs/sdk`](/sdks/js) | `0.6.0-rc.1` | TypeScript and JavaScript reads, React hooks, account operations and [identity](/sdks/identity) |
| [`citrate-labs-sdk`](/sdks/python) | `0.10.0rc1` | Python scripts, model reads and network diagnostics |
| [`@citratelabs/marketplace-sdk`](/sdks/marketplace) | `0.3.0-rc.1` | Contract availability, ABI helpers and event decoding |
| `@citratelabs/chain-config` | `0.4.0-rc.1` | Shared chain and address configuration |

Replace deprecated `@citratelabs/citrate-js` imports with `@citratelabs/sdk`. Remove stored addresses for earlier testnets, including r1007. Reconcile your configuration with the [current address book](/chain/addresses). Confirm runtime code separately for each contract you call.

## Migrate a client

1. Read a public address with the [JavaScript tutorial](/sdks/tutorials/first-app-with-sdk-js) or [Python tutorial](/sdks/python/tutorials/python-quickstart). The expected genesis hash is `0xe369690404ecbcaeeeca7e9706ee0398e25c8d35e49c9752ff3fa94fdcdff82e`.
2. For first-party sign-in, configure a trusted identity key pin and retain both parts of the [verified session](/sdks/identity). Keep the session separate from account signing keys.
3. Move sponsored writes to the [hybrid PQAccount flow](/sdks/bundler). A passkey-only Kernel prediction cannot identify a TOK1B account. Direct account transfers and contract creation are restricted.
4. Check [marketplace availability](/sdks/tutorials/post-a-marketplace-job) before offering jobs. Paid gateway routes are not deployed.

## Where KYC is required, and where it is not

Public chain reads and package installation need no identity verification. For gated actions check the service's policy and the verified [entitlement claim](/sdks/entitlements). A commercial capability alone does not prove KYC. A service that requires `commercial.kyc` must check that requirement explicitly. Access to confidential documents has a separate capability.
