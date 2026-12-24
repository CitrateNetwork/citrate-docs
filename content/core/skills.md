---
title: Teach Hermes a skill
codex_slug: /core/skills
tier: public
source_kind: authored
source: citrate-core src/shell/LearnedPanel.tsx, src/shell/TeachHermesCard.tsx, src/surfaces/hermes/HermesLearn.tsx, docs/HERMES_LEARNING.md, release/components.json, citrate-agent-runtime at db1a0634 agent-learn
surfaces: [CORE-agent]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-10-04T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 10
---

A skill is a set of written instructions Hermes can reuse. Ask “Which skills can you use for this project?” in **Agent › Chat**. Your [persona](/core/personas) influences the list. Describe the task and Hermes can load a matching skill.

## Teach a repeatable task

1. Start [Hermes](/core/hermes) with a [local model](/core/models). Turn on **High-control mode** from the account menu.
2. Open **Agent › Learn › What Hermes learned › Teach Hermes**.
3. In **Task**, describe the result you need. In **Checks**, enter one phrase per line that a correct answer must contain.
4. Choose **Run and check**. Read the response and the result beside each check.
5. If Hermes proposes a skill or memory, inspect the proposed text and choose **Accept** or **Reject**.

For a first exercise, ask “What is the chain ID of the Citrate testnet?” and put `40204` in **Checks**. A passing check confirms the answer contains that phrase. Review the rest of the answer yourself.

## Review what Hermes keeps

Return to **What Hermes learned** to inspect saved skills, learned memories and proposals. If two memories conflict, read both before choosing **Keep this one**.

A failed check prevents a proposal. A session that read web pages or MCP output also cannot propose a new skill. For a local exercise, start a fresh session and provide the facts needed for the task.
