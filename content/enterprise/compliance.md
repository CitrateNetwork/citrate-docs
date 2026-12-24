---
title: Compliance posture, public and sanitized
codex_slug: /enterprise/compliance
tier: public
org_scope: ~
source_kind: authored
source: citrate-compliance/frameworks/README.md
surfaces: [ENT-compliance-pub]
audited_against_sha: 8757357
status: Specified
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
updated: 2026-12-24T00:00:00Z
---

Start with the product, deployment, and data your organization will use. This public summary describes review areas. Certification, attestation, and authorization depend on the scope and evidence for the particular deployment. Consult your legal or compliance team for advice.

## Which systems handle your data?

| Deployment | What to review |
|---|---|
| Citrate Ground on your infrastructure | Identify who administers equipment, models, logs, backups, and support sessions. Match those responsibilities to your signed agreement. |
| [Citrate Core](/core/permissions) | Select **Local only** for on-device model processing. Review identity, updates, web access, and connected services separately. Anyone with a link to a [file shared from disk in chat](/core/groups#share-a-file) can read that file. |
| Public Citrate Network | Review what you publish to the network. VERI is part of membership. Node and consensus software do not check each operator's identity. |
| [Learning Center](/apps/learning-center) | Include school records, guardian packets, signed forms, and exported copies in the district's review. |

For each flow, list the sender, recipient, purpose, retention period, and person responsible for deletion. Check the [data processing agreement](/enterprise/dpa) against the actual configuration, including optional providers.

## Which evidence should I request?

| Review area | Evidence to check |
|---|---|
| SOC 2 | Request the report type, service boundaries, auditor, and dates covered. Confirm that the services you use fall within scope. |
| HIPAA | Identify where protected health information would flow and have counsel assess each party's role and any required agreements. |
| Federal and defense acquisitions | Confirm the controls, assessment level, and evidence named in the solicitation. Ask for applicable NIST control mappings and CMMC records, including their scope and dates. See the [federal review package](/enterprise/federal). |
| FedRAMP | Identify each cloud service and how the agency will use it. Check the [FedRAMP scope criteria](https://www.fedramp.gov/2026/scope/) for that use. |
| FIPS 140-3 | Check the exact module version and operating environment against the [NIST validation registry](https://csrc.nist.gov/projects/cryptographic-module-validation-program/validated-modules). If validation is still in progress, mark the evidence as pending. See [post-quantum protection in Core](/security/post-quantum) for the algorithms in use. |
| ITAR and EAR | Review data classification, approved locations, access, and support arrangements with export counsel before handling controlled material. |
| FERPA, COPPA, and CIPA | Use the [district pilot checklist](/security/education) to review student records, consent, and the services covered by E-Rate. |

## Request current evidence

Contracted, identity-verified principals and assessors can request the [full compliance package](/enterprise/compliance-full) under a non-disclosure agreement. Specify the product, version, operating environment, and documents needed. For a formal response, use the [security questionnaire process](/enterprise/questionnaires).

The framework descriptions follow the `citrate-compliance` register at `8757357`. The [control mappings](/enterprise/compliance-full) describe the specified controls. Use dated reports and certificates for any assessment decision.
