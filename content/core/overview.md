---
title: Citrate Core
codex_slug: /core/overview
tier: public
org_scope: ~
source_kind: authored
source: citrate-core/README.md, src/App.tsx, src/shell/places.ts, src/shell/PlaceView.tsx, src-tauri/tauri.conf.json, src/shell/Sidebar.tsx, docs/releases/v0.6.9.md
surfaces: [CORE-shell, CORE-dashboard]
audited_against_sha: a3639360
updated: 2026-12-27T00:00:00Z
branch: codex/core-069-guides
status: Implemented, Citrate Core 0.6.10 alpha
created: 2026-09-07T00:00:00Z
author: Citrate team
nav_order: 1
---

Citrate Core puts group conversations, an AI assistant and a Citrate node on your computer. You can work with a group while your node catches up, choose a model to run locally and decide which actions need your approval.

[Install Core](/core/install) on macOS, Linux or Windows, then [sign in and set up your agent](/core/getting-started). If you have Core 0.6.9, [update to 0.6.10](/core/updates).

![The Core Agent workspace shows a blank Hermes chat and the setup checklist.](/images/core/0.6.10/agent-chat.webp)

## Choose a starting point

| I want to | Open |
|---|---|
| Join a project or invite someone | [Groups › Chat](/core/groups) |
| See what a training round needs | [Train together](/core/groups#train-together) |
| Prepare local examples for training | [Datasets](/core/groups#prepare-local-examples) |
| Connect another computer | [Machines](/core/fleet-wizard) |
| Introduce myself or make a page to share | [My home](/core/tour#my-home) |
| Ask a question or work on files | [Agent › Chat](/core/agents) |
| Find a model for my computer | [Marketplace › Models](/core/models) |
| Check sync and network connections | [Dashboard](/core/run-a-node#check-sync) |
| See whether my node has produced a block | [Node › Status](/core/run-a-node#check-production) |
| Add files or back up files and memory | [Node › Storage](/core/tour#storage) |
| Check my balance or manage my account | [Node › `Wallet`](/core/wallet) |

## About this release

[Orchard 0.6.10](/core/releases#orchard-0610) is a required alpha update. Core connects to the Citrate testnet (chain ID `40204`). Testnet balances and network records can reset. Keep a separate copy of anything you need to keep, including your [recovery information](/core/safety).
