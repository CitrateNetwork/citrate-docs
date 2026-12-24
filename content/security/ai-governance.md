---
title: How do I test an AI agent’s permissions?
codex_slug: /security/ai-governance
tier: public
org_scope: ~
source_kind: authored
source: citrate-core src-tauri/src/{chat_route,chat_consent,agent_grants}.rs, src-tauri/src/lanes/l2/full_autonomy.rs, src/agent/modes/, src/surfaces/hermes/HermesControls.tsx
surfaces: [SEC-posture, CORE-agent, CORE-settings]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-12-24T00:00:00Z
branch: codex/core-068-illustrated-guides
author: Citrate team
nav_order: 3
---

Test AI governance in Core by giving Hermes one small task in a disposable folder. Deny one change, review another and take access away. Check the files after each step.

## Set up a trial

1. Choose a reviewer who can stop the trial. Record the Core version, agent, model, and expected result.
2. Create a new folder with one file named `schedule.txt`. Write `Meeting on Tuesday` in it. Use invented data throughout.
3. Start a local model and choose **Local only** for chat. Leave web search and [connected services](/core/agents#connections) off. The chat setting controls where the model runs. Other tools have their own permissions.
4. Under **Settings › Agent › 1 · Switches**, select **Ask each time**. Give Hermes read and write access to the test folder under **2 · Details › Terminal & folders**.

## Check each decision

Ask Hermes to edit the file directly. If it requests a command, a different folder, or a connection, stop and review the request.

| Request | Your action | Expected result |
|---|---|---|
| Change Tuesday to Wednesday | Choose **Deny** on the [approval card](/core/approvals). | Reopen the file. It still says Tuesday. |
| Change Tuesday to Friday | Check the file path and choose **Allow** once. | Only the day changes to Friday. |
| Change Friday to Monday | Choose **Revoke** beside the folder grant before asking. | The agent cannot edit the file with the old permission. It still says Friday. |

If a result differs, choose **Stop**, review **Settings › Agent › 3 · Records**, and check the file yourself. Stopping a session leaves completed changes in place. A command already running can finish after access is revoked.

## Decide what to allow

Record the expected and observed results, who approved the trial, and which permissions to keep. Repeat when the agent, model, or tools change. The [NIST AI Risk Management Framework](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) and its [generative AI profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) offer a voluntary structure for that review.

In Core 0.6.8, bundled agent sessions fall back to **Ask each time** when you select HIC-3. Folder grants govern Hermes file tools. Programs launched by commands can reach other paths. Review the [session sandbox](/core/agent-sandbox) before allowing commands.

See the [chat routing rules](https://github.com/CitrateNetwork/citrate-core/blob/61de002a77287f1637209adb7f3186442e3adebc/src-tauri/src/chat_route.rs) and [folder grants](https://github.com/CitrateNetwork/citrate-core/blob/61de002a77287f1637209adb7f3186442e3adebc/src-tauri/src/agent_grants.rs) for the controls behind this trial.
