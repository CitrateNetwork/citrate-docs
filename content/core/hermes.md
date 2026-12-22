---
title: Hermes, the agent in Citrate Core
codex_slug: /core/hermes
tier: public
source_kind: authored
source: citrate-core/src/agent, src-tauri/src/hermes.rs, src-tauri/src/searxng_setup.rs, src/surfaces/hermes/HermesControls.tsx; citrate-agent-runtime/agent-sidecar, agent-loop
surfaces: [CORE-agent]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), introduced in Citrate Core 0.5.0; current in 0.6.6 with the additions listed under "Since 0.6.0"
updated: 2026-12-22T00:00:00Z
created: 2026-10-04T00:00:00Z
branch: docs/066-core-features
author: Larry Klosowski + Claude Opus 5.5
nav_order: 8
---

Hermes is the agent that runs inside Citrate Core, on your own machine and on a model your machine
can hold. This page is for members who want to know what Hermes can do in Citrate Core, what it
asks you before it acts, and where the technical detail lives.

## What it is

Hermes proposes; you decide. It can read, plan, search, write inside folders you grant, run a
contract through tests and audits, and prepare an on-chain action. Every effect on the world, such
as a signature, a transaction, a file write outside a granted folder, a shell command, or a skill or
memory it wants to keep, waits behind a Human In Control (HIC) gate. Nothing is reported as done
unless a check outside the model, such as a passing test or an audit report, says so.

Hermes runs as a separate process next to the app, the sidecar. The sidecar holds no key and cannot
sign. When Hermes needs a signature it asks Citrate Core, and Core opens the same signing ceremony
you already use for every other approval. The chat in the app, the `citrate-agent` command line, and
an MCP client can all look at the same Hermes session.

## How to use it

1. Open **Agent › Chat**. Hermes starts with the model your machine was matched to during
   onboarding (the tier probe picks it; a small machine gets a small model).
2. Ask for what you want in plain language. For a longer piece of work, pick a track (full project,
   smart contract, code, creative, or project management) and answer its short interview.
3. Pick a voice if you like, on the **Choose your agent's voice** setup card or in **Settings › Agent ›
   2 · Details › Personas & voice**.
   Hermes ships with six [personas](/core/personas); each changes tone and the skills on offer, never
   the approval rules.
4. Watch the approvals. An action that needs you appears as a card that says what will happen.
   Choose **Allow** or **Deny**. How often Hermes has to ask is set on
   [permissions and autonomy](/core/permissions); since 0.6.4 new setups start at Auto for safe actions in
   your workspace folder.
5. Turn on the extras you want in **Settings › Agent**. The managed browser, the shell outside your granted
   folders, and the [node MCP server](/core/node-mcp) are off until you turn them on. Web search is on by
   default since 0.6.4 for members who never saved their web settings.

## Reference

| Ability | Default | Where it is described |
|---|---|---|
| Chat with a local model | on | [Getting started](/core/getting-started) |
| Folder grants: read and write only inside folders you choose | no folder granted | [agent-grants](https://github.com/CitrateNetwork/citrate-agent-runtime/tree/main/agent-grants) |
| Web search, page reading and the decide step | on since 0.6.4 for members who never saved web settings; on macOS and Linux Core sets up a private SearXNG on first use (about a minute, "Setting up web search"); on Windows it needs your own SearXNG | [HERMES_WEB_SEARCH_AND_DECIDE](https://github.com/CitrateNetwork/citrate-core/blob/main/docs/HERMES_WEB_SEARCH_AND_DECIDE.md) |
| The Browser pop-out, where you watch Hermes browse | off | [HERMES_BROWSER](https://github.com/CitrateNetwork/citrate-core/blob/main/docs/HERMES_BROWSER.md) |
| Sign-in to sites you chose, a bounded number of times | no budget granted | [WEB_SIGNING_BUDGETS](https://github.com/CitrateNetwork/citrate-core/blob/main/docs/WEB_SIGNING_BUDGETS.md) |
| Tools from MCP servers you add | none added | [MCP_USER_SERVERS](https://github.com/CitrateNetwork/citrate-core/blob/main/docs/MCP_USER_SERVERS.md) |
| Skills, and learning a new one from verified work | reviewed set installed | [Skills](/core/skills) |
| Deploying a contract through the deploy gate | deploy waits for a READY verdict and your approval | the DeployGate section of [formal/README](https://github.com/CitrateNetwork/citrate-core/blob/main/src-tauri/formal/README.md); the faucet is off during the soak, and the Hermes faucet request was retired in 0.6.4 |
| Connecting your other machines | off | [Fleet wizard](/core/fleet-wizard) |

## Since 0.6.0

- **Its own place.** Hermes is the built-in agent in the [Agent place](/core/agents), next to goose and
  Codex, and the only agent on Windows.
- **Node actions (0.6.1).** Hermes can propose node actions. Each one shows an approval card and runs only
  after you approve it. See [approvals](/core/approvals).
- **Connections (0.6.2).** Hermes can use GitHub, Notion, and Google tools through Core's gateway; every
  change asks first. See [the Agent place](/core/agents#connections).
- **0.6.3.** No 12-second cut-off on a turn. Hermes can hand one coding task to Codex after one card, a
  project can let Hermes make local git branches without asking, and a Hermes card waits for you with no
  deadline and appears in the inbox. See [permissions and autonomy](/core/permissions).
- **0.6.4.** Auto for safe actions over your workspace folder is the preselected default; Hermes no longer asks
  before saving a memory or a journal entry at that level; its command card offers **Allow for this session**;
  web search works with no setup on macOS and Linux.
- **0.6.6.** Actions the built-in local model asks for now run and can follow one another. Asked about your
  stake, Hermes answers from your node bond. Cards read **Allow** or **Deny**, and a step that did not run is
  never shown as done.

## Design rationale

Open agents fail in familiar ways: they grade their own work as a success, they act before asking,
and they hang without saying why. Hermes is built against each of those. The model never decides
that a step is done; verifiers do. The sidecar cannot sign at all, so a mistake in the agent cannot
move value without you. The defaults that do act without a card (Auto for safe actions, web search) are
bounded to your workspace folder and to reads, and everything that leaves this computer still asks.

## Failure modes

- **A locked account.** Any request that would sign fails closed. Unlock and ask again.
- **Untrusted content.** Once a session has read a web page or MCP output, it is marked as tainted.
  A tainted session cannot keep a skill or memory, and its effectful calls always ask you.
- **The sidecar stops.** Core restarts it under a supervisor. A request that never reached a
  decision is not signed later; Hermes has to ask again.
- **A small model.** Small models make more tool-call mistakes. Hermes on a small machine uses a
  guided mode with fewer tools at a time.

## Access and canon

Hermes runs on your hardware. Prompts, files and memories stay on your machine unless you turn on a
feature that says it sends something out (web search sends the query; the Jina reader sends the URL).
Every decision you make on an approval card is written to a local decision log.

## Source and verification

Source: `citrate-core` (the app and Core side) and `citrate-agent-runtime` (the sidecar, the loop,
the tools). Audited against core `81ef7a0`. Status: **Implemented**, pre-audit, arriving with
Citrate Core 0.5.0. The agent loop, folder grants, sign-in budgets, the deploy gate and the spend
budget are each **Verified** as a TLA+ model checked with TLC at small bounds; that checks the
design, not the code.
