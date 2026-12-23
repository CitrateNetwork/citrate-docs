---
title: The roadmap
codex_slug: /start/roadmap
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/node/config/tok1b.toml, Citrate program plan, developer reset notice
surfaces: [START-roadmap]
audited_against_sha: bcffc385
status: Specified
created: 2026-06-17T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
---

You can build on the public testnet today. Mainnet is a planning target for the second quarter of
2027. A launch date and final [network economics](/chain/economics) are still open.

## What you can use now

- **Try the network.** Follow [your first 10 minutes](/start/tutorials/your-first-10-minutes) to read
  the chain, or [install Citrate Core](/core/install) to run a node on your computer.
- **Check a deployment.** Compare the hash of block 0 with the [current address book](/chain/addresses)
  before using a contract. Several networks have used chain ID 40204.
- **Plan for a reset.** Save your source and deployment scripts. A fresh genesis starts a new history.
  Contracts, balances, and transaction history will not carry over. Read the [reset notice](/start/testnet-reset).

## Milestones

| Phase | Status | What you can verify |
|---|---|---|
| Testnet, chain ID 40204 | Implemented | Check [network status](/chain/consensus#current-status) and [contract deployments](/chain/addresses). |
| School pilots | Specified | The original plan targeted summer 2026. This page has no confirmed deployment results or revised pilot dates. |
| Mainnet | Specified | Q2 2027 is a target. Check the release configuration and address book again before deploying. |

## Source and verification

The testnet configuration is in `citrate-chain` at `bcffc385`, in `node/config/tok1b.toml`.
The [address book](/chain/addresses) records the network and the latest code checks. The other
milestones reflect program plans. Status: **Implemented** for testnet, **Specified** for the plans.
