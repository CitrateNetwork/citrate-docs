---
title: A primer on the mental models
codex_slug: /start/primer
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/core/consensus/src, citrate-chain/core/api/src/node_rpc.rs, Keyring reference
surfaces: [START-primer]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
---

How does a node pick a block when several arrive together? When can you rely on a transaction?
These five ideas explain what you see as you [read the DAG](/chain/tutorials/read-the-dag).

## What a node sees

### Blue score and height

A block can name several parents. Two blocks can share a height, so height alone cannot tell
you which came first. GhostDAG assigns each block a blue score by counting the ancestors it
classifies as blue. That classification allows up to a configured amount of parallel work.

In `citrate_getDagStats`, look at `selectedTip.hash` to identify the block the node has applied.
Its `blueScore` counts blue blocks in that tip's past. The separate `maxBlueScore` field gives the
highest score across the tips the node has stored. See [consensus](/chain/consensus).

### Confirmation by depth

A block gains weight as later blocks build on it. On the current testnet a block can still move out
of the selected history after 100 confirmations. The explorer uses that depth as a display heuristic.
Nodes exchange checkpoint votes in observed mode, with enforcement switched off.

Check `citrate_getFinalityStatus` before relying on a confirmation policy. The
[consensus status](/chain/consensus#current-status) explains why the `finalized` and `safe` tags
currently point to block 0.

### Merge parents

A block names one **selected parent** and can also point to other tips, called **merge parents**.
Those links let GhostDAG place work from parallel branches into one order. See
[how consensus orders blocks](/chain/consensus).

### Accounts without a seed phrase

In the **Citrate Keyring** design, a smart contract represents your account. A bundler submits
your signed operation, a [sponsor](/aa/paymaster) can cover the fee, and [guardians](/aa/guardians)
can help you recover access. Passkey-only accounts are still a [local development exercise](/aa/passkeys).
For the current desktop sign-in flow, follow [getting started with Core](/core/getting-started).

### SALT, the unit you count in

SALT is used in experimental testnet interfaces. Launch tokenomics, including supply and rewards, remain [to be determined before launch](/chain/economics). Testnet configurations are not launch terms.

## How to use it

Open a transaction in the [explorer](/apps/explorer) and find the block that includes it. Check
the selected parent and any merge parents, then look at the block's depth. As new blocks arrive,
compare the latest tip with the block that contains your transaction. The depth tells you how
much history has accumulated since that block. Confirmation remains probabilistic.

## Reference

| Idea | The key fact | Where it is treated in full |
|---|---|---|
| Blue score | check `selectedTip.blueScore` for the applied tip | [consensus](/chain/consensus) |
| Finality | probabilistic confirmation, checkpoint enforcement off | [consensus, current status](/chain/consensus#current-status) |
| Merge parents | one selected parent and optional merge parents | [consensus](/chain/consensus) |
| Citrate Keyring | smart-contract account, passkey-only flow for local testing | [Citrate Keyring](/aa/passkeys) |
| SALT | Launch terms to be determined | [economics](/chain/economics) |

## Source and verification

Checked against `citrate-chain` at `bcffc385`. See `core/api/src/node_rpc.rs` for the tip fields,
`core/consensus/src/types.rs` for the default depth, and `core/consensus/src/checkpoint_gadget.rs`
for checkpoint voting and enforcement. Status: **Implemented** for testnet ordering.
The [Keyring reference](/aa/passkeys) describes the **Specified** passkey-only flow.
