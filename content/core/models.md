---
title: Models and apps in the Marketplace
codex_slug: /core/models
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src/surfaces/Models.tsx, src/models/licenseSheet.tsx, src/models/capabilities.ts, src/models/localVision.tsx, src/shell/localModels.ts, src/shell/slices/models.ts, src-tauri/src/lanes/l5/chat_model.rs, src-tauri/src/model_delete.rs, src/surfaces/Commissary.tsx, src/surfaces/StoreCatalog.tsx, src-tauri/src/lanes/l6/mcp_catalog/install.rs, release/flags.json
surfaces: [CORE-models, CORE-commissary]
audited_against_sha: 3ec260d9
status: Implemented (pre-audit), Citrate Core 0.6.6. The Apps catalog is wired and lists nothing until its signing key is issued; installing MCP servers from the Marketplace is off
created: 2026-12-22T00:00:00Z
updated: 2026-12-22T00:00:00Z
branch: docs/066-core-features
author: Larry Klosowski (Claude Opus 5.5, DOCS-066)
nav_order: 7.9
---

The **Marketplace** place is where you choose the model that runs chat and your agent on this computer, and
where signed apps will be listed. This page is for members who want to download, switch, or delete a model,
and to know what each screen will and will not do in Citrate Core 0.6.6.

## What it is

The Marketplace has two tabs. **Models** holds the local model, the models on this machine, and a search
for more. **Apps** is the Store: a signed catalog of first-party listings. A model download that needs your
approval shows its approval at the top of **Models**.

![Marketplace › Models: the local model, models on this machine, and the search.](/core/app-models.png)

## How to use it

1. Open **Marketplace › Models**. The **Local model** card shows the model Core sets up for chat (Gemma 4
   E4B, Q4_0, 4.59 GB, Apache-2.0), with a smaller option (Gemma 4 E2B, 2.84 GB). When it is ready, the card
   says "Verified against its pinned SHA-256. Chat can run on this computer."
2. To use a different model for chat, choose **Use** on its row under **On this machine**. The button reads
   **Switching…**, then **In use**. A row can say it is recommended for this machine.
3. To add a model, pick **Hugging Face** or **GitHub** and search. Only models with a published checksum are
   shown. Choose **Download**.
4. If the model has a licence to accept, or the disk is short, an approval sheet sticks to the top of the
   page and the row's button reads **Awaiting your approval** (0.6.6). The sheet names the file, the
   repository and commit, and the licence, and says: "Nothing downloads until you accept. Your acceptance is
   recorded for this repo at this commit only." Choose **Accept and download** or **Cancel**. One approval is
   open at a time; other downloads wait until you answer.
5. An interrupted download is listed with **Resume**.
6. To free space, delete a model. Core asks first and says how much space is freed. You cannot delete the
   model Core ships, the model in use, or a model that is still downloading; the button says why.

> **Screenshot pending.** A new slot for the download approval pinned at the top of Models
> (`/core/models-approval-066.png`). The SHOTS lane lists finished images in its report.

## Reference

| Item | Behaviour |
|---|---|
| Checksums | every download is checked against the source's published checksum; a file that does not match is discarded, never run |
| Capability badges | shown for installed models only: Text, Vision, Audio in, Audio out, Images, Tools, Reasoning. A badge appears only when Core reports the capability usable now; otherwise the row says what it needs |
| Image understanding | **Add image understanding** downloads the model's image part when one exists. Chat sends text only in this build, so images are not sent to the local model yet |
| Image and video models | never started as the chat model. Core reads the file's header, says it is an image or video model, and keeps the file |
| **Apps** (the Store) | lists only a catalog signed with the catalog key. That key has not been issued, so the tab says "Store catalog not available yet" and lists nothing. An install, once a catalog exists, shows what the app asks for and arrives paused |
| MCP servers | installing a server from the Marketplace is off (`MARKETPLACE_INSTALL`); add one in **Settings › Agent › 2 · Details › MCP servers** |

## Design rationale

A model is code that runs on your computer, so the Marketplace shows only what it can verify: a published
checksum for every download, a pinned checksum for the shipped model, and a licence you accept for one
commit only. The Store lists nothing rather than an unsigned catalog. One approval at a time keeps each
licence in front of you instead of behind a queue.

## Failure modes

- **A download does not start.** It may be waiting for your approval at the top of **Models**.
- **"This download cannot start yet."** The disk is too full; the sheet says how much is needed.
- **A checksum does not match.** The file is discarded. Try the download again or pick another source.
- **An image model is picked for chat.** Core refuses and keeps the file. Its message still points to the
  old place, "Hermes › Controls › Models"; that list is now **Settings › Agent › 2 · Details › Models**.
- **The Store is empty.** Expected until the catalog signing key is issued.

## Source and verification

Models: citrate-core `src/surfaces/Models.tsx`, the approval sheet `src/models/licenseSheet.tsx`, the local
model sizes `src/shell/localModels.ts`, badges `src/models/capabilities.ts`, the image and video guard
`src-tauri/src/lanes/l5/chat_model.rs`, deletes `src-tauri/src/model_delete.rs`. Store:
`src/surfaces/StoreCatalog.tsx`. Marketplace installs: `src-tauri/src/lanes/l6/mcp_catalog/install.rs`.
Checked against `3ec260d9` (0.6.6). Status: **Implemented**, pre-audit.
