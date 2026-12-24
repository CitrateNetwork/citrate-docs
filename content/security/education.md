---
title: How can a school pilot AI without using student records?
codex_slug: /security/education
tier: public
org_scope: ~
source_kind: authored
source: citrate-learning-center Cargo.toml, cli-school-bootstrap/src/cli.rs, gui/citrate_learning_center/ui/shell/sidebar.slint, U.S. Department of Education, FTC, USAC
surfaces: [SEC-posture, APP-learning]
audited_against_sha: a34f976
status: Specified
created: 2026-12-24T00:00:00Z
branch: codex/core-068-illustrated-guides
author: Citrate team
nav_order: 5
---

An AI pilot in education can start with an invented class and a lesson anyone can read. Use [Learning Center](/apps/learning-center) to test classroom roles. If you also want to evaluate an AI assistant, run a separate staff trial in [Citrate Core](/security/ai-governance) with a copy of the lesson.

## Try a classroom workflow

1. **Build a sample class.** Create fictitious staff, student, and guardian records from scratch. Keep live school systems and real contact lists disconnected.
2. **Check each role.** Have a teacher open a sample assignment. Switch to a student test account and verify that it cannot manage the roster or view another student's progress.
3. **Test the assistant.** Ask it to turn the public lesson into three practice questions. Have the teacher check the answers, reading level, and accessibility. Keep student work and records out of public file links, training datasets, and marketplace demonstrations.
4. **Practice closing the pilot.** Review who can access exports, guardian packets, logs, and backups. Remove test access and document which copies remain. Learning Center 0.4.0 handles local guardian packet removal and network revocation separately.

## What should a U.S. district review before using real data?

| Question | Who should check |
|---|---|
| Can the school share education records for this purpose? | Ask the district privacy lead to establish the basis for sharing. If using the [FERPA school official exception](https://studentprivacy.ed.gov/faq/i-want-use-online-tool-or-application-part-my-course-however-i-am-worried-it-violation-ferpa), check the school function, direct control over record use and maintenance, annual notice, and limits on reuse and disclosure. |
| Will a covered online service collect personal information from children under 13? | Review the operator's notice and consent process. The [FTC's COPPA guidance for schools](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions) limits school consent to the educational purpose. Separate commercial reuse falls outside that consent. |
| Which internet safety requirements apply? | Ask the E-Rate lead to check the services receiving discounts. [USAC's CIPA guidance](https://www.usac.org/e-rate/applicant-process/starting-services/cipa/) identifies applicable services, filtering, and internet safety policy requirements. |

Have district staff approve the purpose, allowed data, access list, retention period, and contact for family requests. Review applicable state and local rules before moving beyond the trial.

## Higher education

For a university research pilot, start with a public corpus and agree on who may create, retain, and share derived datasets. See the [institutional purchasing checklist](/security/government-software).

For a policy perspective, read Larry Klosowski's [US Should Help Hospitals and Universities Build AI](https://www.newsweek.com/us-should-make-it-easier-hospitals-universities-help-build-ai-12698666), published as a *Newsweek* opinion piece on November 11, 2026.
