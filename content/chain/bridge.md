---
title: Cross-chain bridge
codex_slug: /chain/bridge
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/core/bridge/SECURITY.md
surfaces: [CHAIN-bridge]
audited_against_sha: bcffc385
status: Specified
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

The Citrate bridge is a pre-alpha relay for development on Ethereum Sepolia and Citrate. Use test assets only. Do not send funds to a contract address from a development deployment.

## How a deposit is confirmed

1. The relay watches Sepolia for a deposit event and waits for the configured confirmation depth.
2. Registered oracles independently attest to the event. The relay checks that their signatures refer to the same event and fall within a five-minute window.
3. Once the required number of oracles agree, the relay checks the event against its log of processed deposits. A repeated event cannot produce a second credit.

The development configuration defaults to two attestations from three oracles. The confirmation depth and oracle threshold are separate settings. One controls how long the relay waits on Sepolia. The other controls how many observers must agree.

For ordinary testnet contract reads, use the [Citrate address book](/chain/addresses).

## Source and verification

[Bridge security model](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/bridge/SECURITY.md) at `bcffc385`.
