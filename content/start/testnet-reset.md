---
title: Notice for developers, the testnet will reset
codex_slug: /start/testnet-reset
tier: public
org_scope: ~
source_kind: authored
source: Owner-approved developer notice (2026-11-07), citrate-core docs/releases/v0.6.6.md, content/chain/networks.json
surfaces: [START-testnet-reset]
audited_against_sha: ~
status: Implemented
created: 2026-11-07T17:30:00Z
updated: 2026-12-22T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
nav_order: 1
---

The current Citrate testnet (chain ID 40204) will be reset before mainnet. The reset starts a
new chain from a fresh genesis block. Chain ID 40204 stays the same.

## What this means for you

Treat everything on the current testnet as temporary. Contracts you deploy, balances, and
transaction history will not carry over. Keep your source code and deploy scripts, so you can
redeploy after the reset.

Before using a contract, compare your node's block 0 hash with the [current address book](/chain/addresses).
Older testnets also used 40204. A matching chain ID alone cannot tell you which deployment you have.

## Test SALT

[Citrate Core 0.6.6](/core/releases) reports that the faucet is off during the network soak.
The earlier [faucet](https://faucet.citrate.ai) allowance of 10 test SALT per address every 24 hours
applied while it was open. You can still [read the network](/chain/tutorials/call-citrate-rpc) without
test SALT.

## When it happens

We will post the reset date on this page and on https://x.com/citratenetwork before it
happens. Questions or problems from your hands-on testing are welcome at
https://github.com/CitrateNetwork.
