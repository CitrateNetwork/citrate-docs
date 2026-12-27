---
title: Security Posture & Audit History
codex_slug: /security/posture
tier: public
org_scope: ~
source_kind: authored
source: internal security control plane; GitHub Security Advisories; citrate-core docs/releases/v0.6.9.md, src-tauri/src/update_policy.rs
audited_against_sha: a3639360
surfaces: [SEC-posture]
status: Implemented
created: 2026-09-21T00:00:00Z
author: Citrate team
branch: codex/core-069-guides
updated: 2026-12-25T00:00:00Z
nav_order: 1
---

Use the release instructions for your platform to verify an update. If you find a security problem, report it privately so the team can investigate before details become public.

## Report a vulnerability

1. In the affected GitHub repository, open **Security › Report a vulnerability**. Use this private channel for sensitive details. For initial contact, you can also email [security@citrate.ai](mailto:security@citrate.ai).
2. Include the product, version, operating system, what happened, and the impact. Remove personal data, passwords, recovery phrases, and private keys.
3. Expect an acknowledgment within **72 hours**. We aim to triage reports within **five business days** and coordinate disclosure over **90 days**. See the [organization's reporting policy](https://github.com/CitrateNetwork/.github/blob/main/SECURITY.md).

Keep reports out of public issues. Check published advisories for the component you run, including [Core](https://github.com/CitrateNetwork/citrate-core/security/advisories) and [the node](https://github.com/CitrateNetwork/citrate-chain/security/advisories).

## Verify a Core release

[Core 0.6.10](/core/releases#orchard-0610) is a required alpha update. The [in-app updater](/core/updates) checks the downloaded package and verifies signatures bound to the release version and platform. The Windows installer has no Authenticode signature. For a manual install, [compare its SHA-256 checksum](/core/install#windows) before opening it. Stop if the value is missing or differs.

## Plan a security review

- [Which parts of Core use post-quantum cryptography?](/security/post-quantum) Check update signatures, network connections, and local storage.
- [How do I test an AI agent’s permissions?](/security/ai-governance) Try a file edit, deny a request, and remove access.
- [What should a public buyer request before an AI pilot?](/security/government-software) Review suppliers, accessibility, and data rights.
- [How can a school pilot AI without using student records?](/security/education) Test roles and data handling with an invented class.

## How we review software

Each repository's `AUDIT_TIER.md` defines the review scope. We treat reports for a public repository without a tier record as Tier 1.

| Review scope | Repositories | Review |
|---|---|---|
| **Tier 1**: consensus, value, keys, identity | `citrate-chain` (node, contracts, ZK), `citrate-core`, `citrate-identity`, `citrate-inference-gateway`, `citrate-compute-pool`, `citrate-coop`, `citrate-agent-runtime`, `citrate-sdk-js`, `citrate-sdk-python` | Full adversarial review before every stable release. |
| **Tier 1** access controls | [`citrate-docs`](https://github.com/CitrateNetwork/citrate-docs/blob/c97622fd/AUDIT_TIER.md) | Review sign-in, permissions, and content access. |
| **Tier 3** content | `.github` and other content-only repositories | Review published material and triage corrections. |

For an assessment of a particular release, request the version, scope, reviewer, and date through the [security questionnaire process](/enterprise/questionnaires).
