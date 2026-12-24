---
title: What should a public buyer request before an AI pilot?
codex_slug: /security/government-software
tier: public
org_scope: ~
source_kind: authored
source: citrate-core docs/releases/v0.6.8.md, src-tauri/src/chat_route.rs, src-tauri/src/update_policy.rs, OMB M-25-22 and M-26-05, FedRAMP, Section508.gov
surfaces: [SEC-posture, ENT-federal, ENT-procurement]
audited_against_sha: 61de002a
status: Specified
created: 2026-12-24T00:00:00Z
branch: codex/core-068-illustrated-guides
author: Citrate team
nav_order: 4
---

Before buying AI software for a government agency, request a data flow diagram, release verification steps, accessibility results and an exit plan. Test each claim against one task staff can evaluate with public information.

Ask an agent to summarize a published meeting agenda. Have a second person compare every date, decision and action item with the source.

## What evidence should go in the purchase file?

| Ask for | How to evaluate it |
|---|---|
| A diagram of the proposed deployment | Mark where prompts, files, logs, and backups go. Identify who operates each endpoint and who can access support data. For U.S. federal use, review each cloud service against the [FedRAMP scope criteria](https://www.fedramp.gov/2026/scope/). |
| A release record for each operating system | Match the version, installer checksum, signature checks, required updates, and support process to a test device. Ask for a software bill of materials or an attestation when the acquisition calls for one. [OMB M-26-05](https://www.whitehouse.gov/wp-content/uploads/2026/01/M-26-05-Adopting-a-Risk-Based-Approach-to-Software-and-Hardware-Security.pdf) describes risk-based assurance for federal agencies. |
| Accessibility evidence for the offered version | Request an [Accessibility Conformance Report](https://www.section508.gov/sell/acr/). Test sign-in, approval, denial, and updates with a keyboard and assistive technology. |
| Data rights and exit terms | Ask who can reuse inputs and outputs, including for model training. Test export and deletion with a sample record. Agree on formats, licensing, and transition costs. See [OMB M-25-22, pages 8 and 9](https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-22-Driving-Efficient-Acquisition-of-Artificial-Intelligence-in-Government.pdf). |

## What would a Core trial look like?

1. Install the [approved Core build](/core/install) on a test device. [Core 0.6.8](https://github.com/CitrateNetwork/citrate-core/blob/61de002a77287f1637209adb7f3186442e3adebc/docs/releases/v0.6.8.md) is a required alpha update. Confirm how your team will handle [downloads and restarts](/core/updates).
2. Choose **Local only** for chat and run the [agent permissions test](/security/ai-governance). Check network activity separately for updates, identity, and any connected services.
3. Give the reviewer the original agenda and summary. Record errors, unexpected connections, and tasks that required assistance. Assign an owner to each issue before expanding access.

Use the agency's acquisition rules and the terms of its solicitation. The [on-premises procurement template](/enterprise/procurement) and [federal review package](/enterprise/federal) support a review. The agency makes its deployment decision.

## Perspective

Larry Klosowski discusses a role for public institutions in AI development in [US Should Help Hospitals and Universities Build AI](https://www.newsweek.com/us-should-make-it-easier-hospitals-universities-help-build-ai-12698666), a *Newsweek* opinion piece published November 11, 2026.
