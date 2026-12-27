---
title: What Citrate is
codex_slug: /start/what-is-citrate
tier: public
org_scope: ~
source_kind: authored
source: citrate-core release/network-cut.json, citrate-chain core/api/src/node_rpc.rs, Grove Field Guide
surfaces: [START-what-is-citrate]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
updated: 2026-12-27T00:00:00Z
branch: codex/almanac-canonical-dec26
author: Citrate team
---

[Citrate Core](/core/overview) runs models, agents, and a network node on your computer.
You can chat with a local model, work with a group, or use the same network from your own application.

## Start with a task

| I want to | First step |
|---|---|
| Chat on my computer | [Install Core](/core/install), [sign in](/core/getting-started), then [choose a model](/core/models). |
| Read the network | [Make your first RPC call](/start/tutorials/your-first-10-minutes). You only need a terminal. |
| Build an application | [Choose an SDK](/sdks/overview) and [find a contract](/chain/addresses). |
| Run a node | [Set up a node](/operators/run-a-node) and compare its progress with the [explorer](https://explorer.citrate.ai). |

## Open an app

| App | Where to go |
|---|---|
| Citrate Core | [Install the desktop app](/core/install) or [update an existing installation](/core/updates). |
| Citrate Chat | [Open Citrate Chat](https://chat.citrate.ai). |
| CitrateScan | [Open the public explorer](https://explorer.citrate.ai). |
| [The Grove](https://grove.citrate.ai/about/) | [Play in your browser (18+)](https://grove.citrate.ai/). The [field guide](https://grove.citrate.ai/guide/) covers discoveries saved in your browser, sound controls, and how to open Core. |

## What runs where

A model you load locally runs on your own hardware. A hosted model receives requests at the
provider you choose. Check the active model and provider before you send a message.

The **Citrate Network** records transactions on a public ledger. Each block can link to several
parents. [GhostDAG](/chain/consensus) orders the blocks, including those produced at the same time.

**Citrate Ground** is the [private deployment model](/enterprise/federal). An organization runs
its own infrastructure and decides which records to publish.

## Accounts and membership

You can read the public testnet without signing in. Core uses [Citrate Identity](/aa/identity)
for sign-in. You can run a node without an ID check. See [membership](/core/membership)
for actions that require verification.

## Connect to the testnet

The public RPC endpoint is `https://rpc.citrate.ai`. The testnet uses chain ID **40204**
(`0x9d0c`). Check the [genesis hash](/chain/addresses) before using a contract.
A [testnet reset](/start/testnet-reset) starts a new history with the same chain ID.

See how the clients, services, and repositories fit together on the [ecosystem map](/ecosystem).
