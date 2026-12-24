---
title: Federal and On-Prem Isolation (Gated)
codex_slug: /enterprise/federal
tier: public
org_scope: ~
source_kind: gated
source: citrate-compliance + nist-agent
surfaces: [ENT-federal]
audited_against_sha: 8757357
status: Specified
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
updated: 2026-12-24T00:00:00Z
---

The federal review package covers deployment isolation, control mappings, authorization planning, and export considerations for federal and defense engagements. Use it to evaluate a proposed configuration with your agency's security and acquisition teams.

## How do we review an isolated deployment?

1. **Draw the boundary.** Identify the customer-operated Citrate Ground systems, administrators, storage, backups, and support path. Include every external dependency for identity, updates, models, and monitoring.
2. **Check disconnected operation.** For an air-gapped design, ask how staff import signed updates, verify them, and recover a device. Test essential tasks without network access on the proposed build. Selecting **Local only** in Core controls [chat routing](/core/permissions#where-chat-goes) alone.
3. **Review connected services.** Evaluate the agency's proposed use of each cloud service against the [FedRAMP scope criteria](https://www.fedramp.gov/2026/scope/). Use the [public buyer's checklist](/security/government-software) to plan acceptance testing.

The package describes a proposed isolation design, including the Citrate NIST Agent deployment. A design or control mapping provides no certification, attestation, or authorization to operate. The agency determines its authorization boundary and the evidence it requires.

## How to request access

Access is limited to named federal contracting officers, sponsors, contracted assessors, and authorized auditors with a contractual reason to review the material.

1. Ask your commercial or compliance contact at Citrate for the relevant scope and version.
2. We confirm your role and put a non-disclosure agreement in place.
3. We grant time-limited access to the confidential package and log access.

See [compliance posture](/enterprise/compliance) for the public framework summary or [school pilots](/security/education) for district guidance.

## Source and scope

The design is specified in the private `citrate-compliance` materials at `8757357` and the `nist-agent` control documentation. Request current evidence for the system under review.
