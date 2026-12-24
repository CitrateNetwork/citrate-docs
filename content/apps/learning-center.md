---
title: Citrate Learning Center
codex_slug: /apps/learning-center
tier: public
org_scope: ~
source_kind: authored
source: citrate-learning-center/{README.md, gui/, cli-school-bootstrap/, Cargo.toml}
surfaces: [APP-learning]
audited_against_sha: a34f976
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
updated: 2026-12-24T00:00:00Z
---

Citrate Learning Center is a desktop application for school pilots. Teachers manage assignments, students review their progress, and school staff manage access. Start with [a practice class](/security/education) before importing school records.

## Set up a self-hosted pilot

1. Have the district operator prepare a school-controlled computer, a protected state directory, and a sample roster with invented records. Learning Center 0.4.0 supports self-hosted deployment.
2. Run `citrate-school-bootstrap init` once to create the local setup record. Use `status` to see which steps remain. The operator completes those steps separately.
3. If the district uses Docusign, review the information sent for signatures and configure the Connect receiver. Allow access only to staff responsible for provisioning.
4. Generate trial guardian packets in a protected directory. Check every recipient before distributing any packet. Treat files and console output as sensitive.
5. Open Learning Center with a test account for each role. Verify what each account can see and change before adding real users.

For a source checkout with the school workspace dependencies available, build and start the desktop application from the workspace root.

```bash
cargo build --release -p citrate-learning-center
cargo run --release -p citrate-learning-center
```

## Which screens does each role see?

The sidebar follows the role for the signed-in account. Confirm access by testing the actions themselves.

| Role | Sidebar groups and items |
|---|---|
| Student, TA | Home, Assignments, Progress |
| Teacher | Classroom (Home, Students, Assignments), Finance (Budget) |
| Admin, SuperAdmin | Institution (Overview, Classrooms, Staff), Finance (Budget, Approvals) |
| IT | Accounts (User Accounts, Bulk Import), Devices (Fleet), Infrastructure (Node Status, Security) |
| No role | Getting Started |

All roles have Settings and a password-protected lock screen. The `CMOSuperAdmin` role uses the administrator views for cross-school management.

The desktop uses these services in `gui/citrate_edu_app/src/services/`.

| Service | What it does |
|---|---|
| `roster.rs` | Bulk import from SIS exports (Infinite Campus, PowerSchool), as CSV, TSV, or XLSX. |
| `classroom.rs` | Classrooms, devices, and assignments. |
| `budget.rs` | Budget allocation and cashout requests. |
| `institutional.rs` | Vault status and the cashout approval lifecycle. |
| `cmo_portal.rs` | Cross-school administration for charter-management operators. |

## What does the setup tool do?

Run `citrate-school-bootstrap` with one of these subcommands. Use `--state-dir` to select the state directory.

| Command | Result |
|---|---|
| `init` | Creates the local setup record. An optional `--config` file supplies the institution type. |
| `status` | Lists completed, current, and remaining steps. |
| `resume` | Prints the saved step and exits. The operator continues the work. |
| `daemon` | Receives Docusign Connect events for the setup record. The default listener is `127.0.0.1:8091` behind a TLS proxy. |
| `generate-guardian-packets` | Creates packet files for delivery by authorized staff. Review skipped entries separately. |
| `revoke-guardian-packet` | Removes the local packet files, records the action, and prints instructions for separate network revocation. |
| `reset` | Deletes the local setup state after confirmation. Staff must void any outstanding Docusign envelopes separately. |

The setup tool supports file delivery. The `--hosted`, `--smtp`, and `--print-pdf` options are unavailable in this version.

## Protect school records

The application encrypts its local store and uses pseudonymous identifiers for network records. The district controls the mapping back to individuals. Keep that mapping, roster exports, packet files, and logs in access-controlled storage. Check any information shared with a signing provider under the district's agreement.

For a guardian request, verify local removal and network revocation separately. Check delivered copies, logs, and backups against the district's retention policy. Removing a packet alone does not erase a student's records.

See the [district privacy checklist](/security/education) for FERPA, COPPA, and CIPA questions. Confirm program eligibility and deployment terms through the district's Citrate contact.

## Source and verification

Learning Center 0.4.0 at `a34f976` implements the desktop, role checks, and local setup commands. The workspace defines the executables in `gui/citrate_learning_center/Cargo.toml` and `cli-school-bootstrap/Cargo.toml`. The command behavior is in `cli-school-bootstrap/src/cli.rs`. The sidebar is in `gui/citrate_learning_center/ui/shell/sidebar.slint`, and the local store and access checks are in `gui/citrate_edu_app/src/`.
