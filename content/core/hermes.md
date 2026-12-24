---
title: Get started with Hermes
codex_slug: /core/hermes
tier: public
source_kind: authored
source: citrate-core/src/agent, src/components/AgentChat.tsx, src-tauri/src/hermes.rs, src-tauri/src/searxng_setup.rs, src/surfaces/hermes/HermesControls.tsx, citrate-agent-runtime/agent-sidecar, agent-loop, src/surfaces/hermes/ControlsPanel.tsx, src-tauri/src/hermes_mcp.rs, release/components.json
surfaces: [CORE-agent]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
updated: 2026-12-24T00:00:00Z
created: 2026-10-04T00:00:00Z
branch: codex/ecosystem-almanac
author: Larry Klosowski + Claude Opus 5.5
nav_order: 8
---

Hermes is the assistant built into Citrate Core on macOS, Linux and Windows. It can answer questions, work with project files and check your node. Start with a task you can verify on screen.

## Ask about your node

1. Under **Agent › Agents**, choose **Hermes** for new chats. Check that a [chat model](/core/models) is ready.
2. Open **Agent › Chat** and choose **New chat**.
3. Ask “How many peers can my node see? Show me the source of the reading.”
4. Compare the reply with **Node › Status › This node › Direct peers**. If Hermes needs access to the node tools, [connect your node](/core/node-mcp#connect-hermes).

Open **⋯** and turn on **Advanced view** to inspect the steps and sources behind a reply. When Hermes proposes a change, read the [approval card](/core/approvals) before choosing **Allow** or **Deny**.

## Work on a project

Grant a project folder under **Settings › Agent › 2 · Details › Terminal & folders**. For a first task, grant read access and ask Hermes to summarize the project and suggest three next steps. Review the plan before you grant write access.

Choose a [persona](/core/personas) for a preferred writing style, run a workflow or [teach Hermes a skill](/core/skills). For coding tasks on macOS and Linux, Hermes can also propose a [handoff to Codex](/core/agents#work-on-files).

## Control what leaves your computer

- Choose local model processing under **Settings › Agent › 1 · Switches**. Review [model routing and permissions](/core/permissions#where-chat-goes) before sharing private files.
- Web search sends the query to a search service. Under **2 · Details › Web search & decisions**, review the search provider. On macOS and Linux, initial SearXNG setup can take about a minute. Windows requires your own SearXNG service.
- Check [Connections](/core/agents#connections) before asking Hermes to use an external service. Limit read access to the accounts you need.
