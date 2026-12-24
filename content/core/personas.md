---
title: Hermes personas and tracks
codex_slug: /core/personas
tier: public
source_kind: authored
source: citrate-core src/components/PersonaPicker.tsx, src/agent/trackWorkflows.ts, release/components.json, citrate-agent-runtime at db1a0634 agent-loop/personas/personas.toml
surfaces: [CORE-agent, CORE-settings]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-10-04T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 11
---

A persona changes how [Hermes](/core/hermes) writes and which skills it offers. A track organizes a project into workflows. Changing a persona leaves your [permissions](/core/permissions) in place.

## Pick a voice

Choose **Choose your agent's voice** in **Agent › Setup**, or open **Settings › Agent › 2 · Details › Personas & voice**. Select **Hermes (default voice)** for the standard style, or try one of these personas.

| Persona | Best for | Starting workflow |
|---|---|---|
| Graft | Building a project in code | `hello-mint` |
| Pith | Reviewing a smart contract | `audit-a-contract` |
| Zest | Exploring a creative brief | `creative-project` |
| Trellis | Planning a project | `project-plan` |
| Sprout | Learning how to launch a project | `launch-checklist` |
| Crew | Reporting on operations | `status-note` |

## Try a workflow

Start your [local model](/core/models) and open **Agent › Chat**. Enter `/run status-note` to start a status update. Follow the prompts and check the results of each step. If Core asks you to enable the Hermes loop, turn it on under **Settings › App** and send the command again.

## Create your own persona

Choose **Create a custom persona** under **Personas & voice**. Enter a name, one-line summary, voice and tone. Write one style rule per line, pick a default track and choose **Check and save**.

For spoken responses, turn on **Read replies aloud** and choose a voice available on your computer.
