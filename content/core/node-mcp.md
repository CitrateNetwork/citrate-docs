---
title: Connect an agent to the node MCP server
codex_slug: /core/node-mcp
tier: public
source_kind: authored
source: citrate-core src-tauri/src/node_mcp.rs, src/components/HermesMcpCard.tsx; citrate-core/src-tauri/src/node_mcp_*.rs, docs/NODE_MCP_SERVER.md, src-tauri/src/hermes_mcp.rs, src/nodeMcp/NodeMcpPanel.tsx
surfaces: [CORE-settings, CORE-agent]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-10-04T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 9
---

Core's Model Context Protocol (MCP) server lets a client on this computer read node information and propose changes for your approval. The server starts off. Keep it on loopback and give each client its own token.

## Connect a client

1. Open **Settings › API endpoints & keys › Node MCP server** and turn it on. The default address is `http://127.0.0.1:47204/mcp`.
2. Create a connect token. Give it the name of the client so you can recognize its requests.
3. Copy the token or the setup command shown for your client. The token appears once. Keep it out of chat, shared logs and project files.
4. Configure the client with the command from Core. If the client uses standard input and output, use the **stdio** option.
5. Ask the client to call `chain_head` and show the chain ID, height and source. On the Citrate testnet the chain ID is `40204`.

## Choose a tool

| Task | Tools | Result |
|---|---|---|
| Check sync and network height | `node_status`, `chain_head` | Returns the reading and its source. A public endpoint can answer network reads during sync. |
| Inspect an account or contract | `get_balance`, `chain_call`, `get_logs` | Returns data without changing the account. |
| Inspect a group cluster | `cluster_status` | Returns the cluster's status. |
| Request a change | `pin_add`, `invite_create`, `cluster_join` | Opens a request for review in Core. |
| Propose a transaction or deployment | `tx_propose`, `deploy_propose` | Requires [signing approval](/core/approvals). A deployment also needs passing checks for that exact code. |
| Follow a request | `request_status` | Shows the state of this client's request. |

## Connect Hermes

With the server running, open **Settings › Agent › 2 · Details › MCP servers**. Under **Connected tools (MCP)**, enable **Your node**. Hermes can read from the node and propose actions. Core checks your [control level](/core/permissions) and asks for approval before executing a change.

## Revoke access

Return to **Node MCP server** and revoke the client's token if you stop using it or suspect it was exposed. Core closes that client's sessions and pending requests. Create a fresh token if the client needs to reconnect.
