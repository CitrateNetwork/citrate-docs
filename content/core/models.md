---
title: Models and apps in the Marketplace
codex_slug: /core/models
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/surfaces/Models.tsx, src/onboarding/LocalModelControls.tsx, src/models/licenseSheet.tsx, src/models/capabilities.ts, src/models/localVision.tsx, src/shell/localModels.ts, src/shell/slices/models.ts, src-tauri/src/lanes/l5/chat_model.rs, src-tauri/src/model_delete.rs, src/surfaces/Commissary.tsx, src/surfaces/StoreCatalog.tsx, src-tauri/src/lanes/l6/mcp_catalog/install.rs, release/flags.json
surfaces: [CORE-models, CORE-commissary]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-22T00:00:00Z
updated: 2026-12-26T00:00:00Z
branch: codex/almanac-canonical-dec26
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.9
---

Open **Marketplace › Models** to choose a model for chat on this computer. Use the **Local model** card to [download Gemma 4 E4B](/core/models#download-a-model) (about 4.6 GB). If you have less space, select **Choose a smaller model** for Gemma 4 E2B (about 2.8 GB).

## Find a model

For a different model, scroll to **Add a model**. Core lists files that have a published checksum so it can verify the download.

### Hugging Face

Choose **Hugging Face**, enter `gemma gguf` or a model name and choose **Search**. Compare file sizes, then choose **Details** beside a result. Scroll below the results to check the repository, revision, license and files.

![Hugging Face results on Linux show several Gemma files with their sizes, revisions and Details buttons.](/images/core/0.6.8/hugging-face.webp)

*Core 0.6.8.*

### GitHub

Choose **GitHub**, enter the exact repository name in `owner/repo` format and choose **Search**. To give an agent access to a GitHub account, use [Connections](/core/agents#connections).

![The GitHub search field under Add a model on macOS takes the repository owner and name.](/images/core/0.6.8/github-models.webp)

*Core 0.6.8.*

## Download a model

1. Check the file size and the space available on your computer.
2. Choose **Download** on the local model or beside a search result. If the row says **Awaiting your approval**, select it to return to the review at the top of **Models**.
3. If Core asks for approval, review the file, repository, revision, license and space required. **Accept and download** applies to this revision. Choose **Cancel** if the details are wrong.
4. Wait for verification. If interrupted, choose **Resume**. If a checksum fails, Core discards the file. Retry from a source you trust.

Core shows one download approval at a time. Answer the open request before starting another.

## Switch the chat model

Under **On this machine**, choose **Use** beside an installed text model. Wait for **In use**, then open [Agent › Chat](/core/agents). The same choice is available in **Settings › Agent › 2 · Details › Models**.

Capability badges show what Core can use on this computer. An image or video generation model cannot run as your chat model. Core keeps the file if you select one by mistake.

## Free up space

Select a model to delete and check the amount of space Core will free before confirming. Switch to a different model first if the one you want to remove is in use. Core protects its bundled model and active downloads.

## Apps

**Marketplace › Apps** displays verified catalog listings. If you see **Store catalog not available yet**, you can still connect a tool server under **Settings › Agent › 2 · Details › MCP servers**. To let an external client read your own node, set up the [node MCP server](/core/node-mcp).
