---
title: What Citrate is
codex_slug: /start/what-is-citrate
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain + Citrate mission
surfaces: [START-what-is-citrate]
audited_against_sha: 9d5959e
status: Implemented
created: 2026-06-17T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
---

Citrate lets you run models and agents on your own hardware and use a shared ledger to record
work. [Citrate Core](/core/overview) brings a local agent, an account, and a network node together
in one desktop app.

## What it is

The **Citrate Network** is a public ledger written in Rust. Its testnet uses chain ID 40204.
Blocks can have several parents. The network uses [GhostDAG](/chain/consensus) to put those
blocks in order, so the ledger can include work that arrived at the same time.

**Citrate Ground** is the private deployment model. An organization runs compute on its own
machines and decides which records to publish. The [enterprise guide](/enterprise/federal)
describes that boundary.

You can read the testnet without an account. In Core, you can sign in and run a full node
without completing an ID check. [Membership](/core/membership) explains when verification
is required, and [Citrate Identity](/aa/identity) describes how the service processes evidence.

> **Using the testnet.** SALT amounts and fees are experimental. [Launch tokenomics remain
> to be determined](/chain/economics). A [reset](/start/testnet-reset) starts a new history.

## How to use it

Pick the path that matches why you are here.

1. **Try the app.** [Install Core](/core/install), [sign in](/core/getting-started), and
   [choose a local model](/core/models).
2. **Build an application.** Read the [primer](/start/primer), make your first
   [RPC calls](/start/tutorials/your-first-10-minutes), and choose an [SDK](/sdks/overview).
3. **Operate hardware.** [Run a node](/operators/run-a-node) and check the
   [inference gateway's deployment status](/compute/gateway) before planning paid work.
4. **Evaluate a deployment.** Read the [roadmap](/start/roadmap) and compare the
   [research papers](/research/gradient-papers) with the current testnet references.

## Reference

The surfaces you will meet across Almanac, named once here so the names are familiar later.

| Surface | What it is |
|---|---|
| Citrate Network | the public ledger, the BlockDAG and its contracts |
| Citrate Ground | a private, on-premise instance behind your own firewall |
| Citrate Market | the marketplace design for buying and selling compute |
| Citrate Orchard | the federated-learning surface, where models train across nodes |
| Citrate Node | the daemon an operator runs to contribute compute |
| Citrate Keyring | your account, your keys, and account recovery |
| Citrate Schools | the program giving US K-12 public schools free access in perpetuity |

To check the chain ID of a node running on your machine, run this command.

```bash
curl -s http://127.0.0.1:8545 -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}'
# {"jsonrpc":"2.0","id":1,"result":"0x9d0c"}   # 0x9d0c is 40204
```

The same chain ID can span several resets. Compare block 0 with the
[current address book](/chain/addresses) before using a contract.

## Source and verification

The original chain reference was checked against `citrate-chain` at `9d5959e`. See
[chain parameters and genesis](/chain/genesis) for the current network configuration and
[Core release notes](/core/releases) for desktop availability. Status: **Implemented** for
the public testnet. The [roadmap](/start/roadmap) tracks planned releases.
