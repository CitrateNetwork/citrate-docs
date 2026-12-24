---
title: Use an agent to monitor your node
codex_slug: /core/for-agents
tier: public
org_scope: ~
source_kind: authored
source: citrate-core/src/shell/places.ts, src-tauri/src/lanes/l1/acp_chat.rs, src-tauri/src/node_mcp.rs, src-tauri/src/ceremony.rs, src-tauri/src/lib.rs
surfaces: [CORE-agent]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-09-07T00:00:00Z
updated: 2026-12-24T00:00:00Z
branch: codex/ecosystem-almanac
author: Citrate team
nav_order: 6
---

For a quick check inside Core, use [Hermes](/core/hermes). For an external client on the same computer, connect through the [node MCP server](/core/node-mcp). Keep Core running while the client works.

## Read the guides from an agent

Open the [Markdown index](/markdown) and select the task you want to check. Each guide starts with a link to its browser version. Use that link when citing a source.

```sh
curl -fsS https://docs.citrate.ai/markdown/core/run-a-node.md
```

For a short list of starting points, use [llms.txt](/llms.txt). Reading a guide requires no connection to your node.

## Start with a read

Ask the agent to show the node's status, current block height, peer count and data source. Compare the response with **Node › Status**. During sync, a network read can come from a public endpoint. Use the local node status to decide whether your own computer has caught up.

A useful monitoring request is “Check my node and list any changes in height, peers and sync status. If a reading is unavailable, name it. Leave all settings unchanged.”

## Plan work that needs approval

- Ask for a summary of the proposed change, the account or group it affects and the expected result.
- Inspect the [approval card](/core/approvals) in Core. Check which client made the request before you allow it.
- For an external client, use `request_status` to check its previous request before issuing another one. A pending request still needs a decision.

## Unattended monitoring

Use read tools for unattended checks. A person must review signing requests in Core. Keep the node RPC and MCP server on loopback, give each client its own token and revoke it when monitoring ends. Never give an agent your recovery phrase or signing keys.
