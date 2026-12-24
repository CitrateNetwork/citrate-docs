---
title: Models and apps in the Marketplace
codex_slug: /core/models
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/surfaces/Models.tsx, src/models/licenseSheet.tsx, src/models/capabilities.ts, src/models/localVision.tsx, src/shell/localModels.ts, src/shell/slices/models.ts, src-tauri/src/lanes/l5/chat_model.rs, src-tauri/src/model_delete.rs, src/surfaces/Commissary.tsx, src/surfaces/StoreCatalog.tsx, src-tauri/src/lanes/l6/mcp_catalog/install.rs, release/flags.json
surfaces: [CORE-models, CORE-commissary]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-23T00:00:00Z
branch: codex/ecosystem-almanac
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.9
---

Open **Marketplace › Models** to choose a model for chat on this computer. The **Local model** card offers Gemma 4 E4B (about 4.6 GB) and a smaller Gemma 4 E2B option (about 2.8 GB).

## Download a model

1. Choose the local model or search **Hugging Face** or **GitHub** for a model with a published checksum.
2. Choose **Download**. If the row says **Awaiting your approval**, scroll to the top of **Models**.
3. Review the file, repository, revision, license and space required. **Accept and download** applies to this revision. Choose **Cancel** if the details are wrong.
4. Wait for verification. If interrupted, choose **Resume**. If a checksum fails, Core discards the file. Retry from a source you trust.

Core shows one download approval at a time. Answer the open request before starting another.

## Switch the chat model

Under **On this machine**, choose **Use** beside an installed text model. Wait for **In use**, then open [Agent › Chat](/core/agents). The same choice is available in **Settings › Agent › 2 · Details › Models**.

Capability badges show what Core can use on this computer. An image or video generation model cannot run as your chat model. Core keeps the file if you select one by mistake.

## Free up space

Select a model to delete and check the amount of space Core will free before confirming. Switch to a different model first if the one you want to remove is in use. Core protects its bundled model and active downloads.

## Apps

**Marketplace › Apps** displays verified catalog listings. If the catalog is unavailable, the tab stays empty. To connect a tool server, use **Settings › Agent › 2 · Details › MCP servers**. To let an external client read your own node, set up the [node MCP server](/core/node-mcp).
