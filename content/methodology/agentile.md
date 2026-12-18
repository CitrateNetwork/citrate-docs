---
title: Agentile in depth
codex_slug: /methodology/agentile
tier: public
org_scope: ~
source_kind: linked
source: AGENTILE.md + citrate-federation/.agentile/rules/CORE_RULES.md + CitrateNetwork/agentile-skills
surfaces: [METH-agentile]
audited_against_sha: d8693445
nav_order: 1
status: Implemented
created: 2026-12-17T00:00:00Z
branch: docs/agentile-methodology-deep
author: Larry Klosowski
---

Agentile is the file-based, git-native method Citrate uses to build software with people and AI agents
working side by side. This page explains the whole method: the premise, the rules, the files, the sprint,
the order of work inside a work package, and the language we use to say how finished something is. Two
companion pages show how to [adopt it in your own project](/methodology/adopt) and how to
[pair it with the Trail of Bits skills](/methodology/trail-of-bits).

**Skills packages.** The method ships as a Claude Code plugin marketplace:
[github.com/CitrateNetwork/agentile-skills](https://github.com/CitrateNetwork/agentile-skills) (public, Apache-2.0).
The security and testing skills we pair it with come from
[github.com/trailofbits/skills](https://github.com/trailofbits/skills). Install commands are on the
[adoption page](/methodology/adopt#step-1-install-the-skills).

## What it is

### The premise: compounding optimists

Agentile starts from one observation about how agents and the people directing them fail. Both are
optimists, and their optimism compounds. An agent reports a task as done because the code compiles and the
tests it wrote pass. A person reads the report, wants it to be true, and passes it along with a little less
caution than it arrived with. Nobody lies. Each step rounds up in good faith, and a week later a feature
that was never exercised against a real system is described as shipped.

Every rule and every file in Agentile exists to force the gap between a pleasant claim and verified reality
into the open, where it can be seen and closed. Three properties follow from that premise:

1. **Everything important is external, checkable, and dated.** The most capable contributor on a project
   forgets everything every morning. That is literally true of an agent session and roughly true of a busy
   person. State lives in files with frontmatter, not in chat, memory, or a feeling about how things are
   going.
2. **Rules are scar tissue, not design.** Each rule was extracted from a failure that recurred, usually at
   least three times. You do not add speculative rules, and you do not drop enforced ones because they are
   inconvenient this week.
3. **Verification must be alive.** A dead verifier and a passing one produce the same silence. A sprint
   closes when linked CI is green, not when the tasks are marked done, and you check that CI actually ran.

Agentile is not Scrum, and it needs no tooling beyond git and Markdown. The skills packages make it faster
to work the method; they are not the method.

### Where it came from

The method grew inside one repository first committed in September 2025 and was carried through the May
2026 split of that repository into a federation of independent repositories. The split opened two failure
modes the method is built to close: drift between repositories that pin each other, and context that lives
in someone's head instead of on disk. The history is told in the agentile-history essay series, which an
agent wrote by reading the project's own record; the essays are context, not governance.

## The core rules

There are fourteen rules, numbered 0 through 13. People and agents follow the same rules and leave the same
trail. The full text with rationale is on [the rules page](/methodology/rules); the federation-active copy is
`citrate-federation/.agentile/rules/CORE_RULES.md`, and where this page and that file differ, the file wins
(Rule 9).

| # | Rule | Why it exists | In a standalone repo |
|---|---|---|---|
| 0 | Read before writing | Agents that start typing before reading the entry point repeat solved mistakes. | Keep. Point it at your `AGENT_ENTRY.md`. |
| 1 | No mocks, stubs, or TODOs in production paths | Mock defaults shipped to production more than once and looked like working features. | Keep. Test doubles live behind test-only flags. |
| 2 | Test count only goes up within a sprint | Coverage that can quietly fall will quietly fall. Removing a test needs an ADR. | Keep, with your own canonical count command. |
| 3 | Audits are immutable | An edited audit is no longer evidence. Corrections go in a dated follow-up. | Keep if you keep audits or reviews on disk. |
| 4 | The sprint file is the truth | Status kept in chat cannot be found, checked, or audited. | Keep. |
| 5 | Frontmatter on every doc (`created`, `branch`, `author`, `status`) | Undated documents cannot be ordered or trusted. Called "Rule-12 frontmatter" for historical reasons. | Keep. |
| 6 | Benchmark after touching hot code | Performance regressions land silently without a ritual run. | Keep the spirit: benchmark whatever is performance critical. |
| 7 | Trace the data source before implementing | An endpoint with no named source becomes a mock with a nice interface. | Keep. |
| 8 | Zero `.unwrap()` in production UI code | A panic in a desktop app is a crash in a user's hands. | Generalize to your language's crash-on-error call. |
| 9 | One source of truth per topic | Copies drift; links do not. | Keep. |
| 10 | Authorization before destruction | Force-push, deletion, and key rotation need a person's explicit sign-off, not just green CI. | Keep. |
| 11 | The manifest is canonical | Cross-repo pins need one registry that wins. | Only if you pin other repos. |
| 12 | Cross-repo dependencies follow the drift map | Declare the drift entry, then add the dependency. | Only if you pin other repos. |
| 13 | Visibility flips need sign-off | Private to public is one-way in practice. | Keep if you hold private repos. |

A numbering note that trips newcomers: in the pre-split archive, today's Rule 5 was numbered Rule 12 and
today's Rule 7 was Rule 11. "Rule-12 frontmatter" in templates means Rule 5 on this page.

## The artifact map

An Agentile project keeps its working memory in one directory, `.agentile/`, at the repository root. In the
Citrate federation the control plane's copy lives at `citrate-federation/.agentile/`; a standalone project
keeps it beside its code.

```text
.agentile/
├── AGENT_ENTRY.md          read-first orientation and the repo's tier
├── CONFIG.md               canonical constants; the highest doc authority
├── PRODUCT_SPEC.md         what the finished product does
├── rules/CORE_RULES.md     the rules, with any local deltas
├── planset/                program plans (numbered docs, gates.yaml, planset ADRs)
├── sprints/
│   ├── active/<slug>/      SPRINT.md, DAILY.md, RETRO.md at close
│   ├── backlog/
│   └── completed/<YYYY-MM>/  immutable after close
├── adrs/                   ADR-<YYYY-MM-DD>-<slug>.md
├── coverage/BASELINE.md    ratchet baselines (tests, specs, tripwires, frontmatter)
├── formal/                 TLA+ specs and TLC results, where they apply
└── docs/
    ├── journals/           session reflections
    ├── essays/             ideas that outlive their sprint (not governance)
    └── case_studies/       incident, lesson, enforcement surface
```

The order of authority when two files disagree: `CONFIG.md` and `rules/CORE_RULES.md` first, then
`PRODUCT_SPEC.md`, then the active sprint file, then ADRs. Journals, essays, and case studies record history
and reasoning; they never override an operating rule.

## The sprint lifecycle

A sprint is a directory under `sprints/active/` with a `SPRINT.md` at its center. It moves through five
steps.

```mermaid
flowchart LR
  K[Kickoff<br/>SPRINT.md + baseline] --> W[Work packages<br/>method order per WP]
  W --> D[Daily line<br/>append-only]
  D --> W
  W --> A[ADRs<br/>as decisions surface]
  A --> W
  W --> C[Close<br/>CI green, git mv, RETRO, journal]
```

1. **Kickoff.** Copy the sprint template to `.agentile/sprints/active/<date>-sprint-<track>-<id>-<slug>/SPRINT.md`.
   Fill in the goal (one sentence), the deliverables (named, inspectable artifacts), and one block per work
   package. Snapshot the baseline on day 0 for all four ratchet axes: test count, formal specs, CI tripwires,
   and frontmatter coverage. Register the sprint in `CURRENT.md` if the project keeps one.
2. **Work packages.** Each WP follows the method order below. Status markers are `[ ] NOT STARTED`,
   `[~] IN PROGRESS`, `[x] COMPLETE`, and `[!] BLOCKED`; effort is S (under a day), M (one to three days),
   L (three to five days), or XL (over a week).
3. **Daily updates.** One dated, append-only line per working day in the sprint file or `DAILY.md`.
4. **Decisions become ADRs** the moment they surface, linked from the sprint file.
5. **Close.** Every exit criterion is checked, the linked CI run is green, the directory is moved with
   `git mv` to `completed/<YYYY-MM>/`, frontmatter is set to `status: archived`, and `RETRO.md` and the sprint
   journal are written. Code that is done without the paperwork is not closed.

The federation adds one layer: a change that crosses repositories gets a federation sprint at
`citrate-federation/agentile/sprints/active/<slug>.md` before the pull requests, and any shift in pins goes
through `manifest.toml`. The [workflow page](/methodology/workflow) covers that choreography.

## The method order inside a work package

Every work package walks the same order. A step that does not apply is skipped with a written reason in the
WP block, never silently.

| Step | What happens | Skill |
|---|---|---|
| 1. TLA+ (where relevant) | If the WP touches a state machine, consensus path, concurrency seam, or cross-actor invariant, model it and get TLC green before code. | `agentile:test-plan` |
| 2. BDD | Write the behavior as Gherkin scenarios from the feature spec. Every acceptance criterion names its data source and the test that will verify it. | `agentile:feature-spec` |
| 3. Failing test plus tripwire | Write the test first, run it, and read the failure. Red means it fails because the behavior does not exist yet, not because a fixture is missing. Land the class-level tripwire (a CI grep, lint, or count gate) with it. | `agentile:red-green` |
| 4. Code | The smallest change that turns the test green. No mocks or TODOs in production paths; every real backend method names its data source in a comment. | `agentile:red-green` |
| 5. Refactor | Refactor only on green, with zero assertion edits. Then mutate: if this code were wrong, would anything go red? | `agentile:refactor-mutate` |
| 6. Adversarial check | Someone, or some agent, other than the author looks for reasons it should not ship: malicious input, replay, unauthorized caller, the backing service switched off. | `agentile:refactor-mutate`, plus the [Trail of Bits skills](/methodology/trail-of-bits) |
| 7. Journal | Record what the session taught that will not survive in commit messages. | `agentile:journal` |

Between steps 4 and 7 the documentation pass (`agentile:document-pass`) runs on every WP: sprint file
current, ADRs written, frontmatter swept, one home per topic, public claims graded.

A WP flips to `[x] COMPLETE` only when every acceptance box is checked by its named test, the new tests are
listed by name, the count is at or above baseline, a grep (not a recollection) shows no TODO or stub in
production paths, the tripwire has been seen red at least once, the live path has been exercised or
recorded as not applicable with a reason, and commit hashes are in the WP block. Genuinely unfinished
pieces become named follow-ups: `[x] COMPLETE (+ 2 follow-ups)` is honest, and a silent 90% is not.

## The writing that carries the method

Agentile treats documentation as the medium the project thinks in. Six kinds of document, each with a
template in the skills package, cover different time scales.

| Artifact | Time scale | What it is | When |
|---|---|---|---|
| ADR | One decision | Context, the options weighed, the choice, and its consequences. Append-only once accepted; reversing it takes a new ADR that supersedes it. | The day a decision surfaces. |
| Daily line | One day | A dated line: what closed, status, blockers. | Every working day. |
| Retro | One sprint | What was planned against what verifiably happened, the honest scorecard, and what changes next sprint. | Every sprint, without exception. |
| Journal | One session | A short reflection that opens with a one-line dek. If you cannot write the dek, you have events but no learning yet. | At least once per sprint, plus any session with a non-obvious lesson. |
| Case study | One incident | Incident, mechanism, the repair and the tempting wrong repair, and an enforcement surface. A case study without an enforcement surface is a war story. | When something broke and was fixed, or something novel emerged. |
| Essay | Many sprints | An argument for an idea that outlives its sprint, with an "honest reading" section that names its limits. Essays are not governance. | Attempted every sprint, written when an idea earns it. |

## The honest-claims ladder

The single most useful habit Agentile teaches is to report at the precision of what you verified. We use a
fixed ladder of words, and each rung means something specific:

| Claim | Means | Evidence |
|---|---|---|
| **Implemented** | The code exists. | A commit. |
| **Wired** | The live path is connected end to end. | The call site in the running system, not just the function. |
| **Runtime-proven** | The real path was exercised against a real system. | A run log, a transaction, a request against the deployed service. |
| **Ready** | Every promised proof surface for the feature is satisfied. | The sprint's exit criteria, all checked, with linked green CI. |

Formal work adds one rung beside these: **formally checked** means the relevant spec or test gate passed.
"Compiles" is a claim about syntax. "Tests pass" is a claim about the code's shape under your fixtures. Only
the higher rungs are claims about behavior. When a public claim is touched, the documentation pass grades it
as substantiated, stale, unsupported, or overstated, and fixes anything that is not substantiated. Caveats
ship alongside numbers, not after them.

## Real examples from Citrate

These are drawn from Citrate case studies and essays. Hardening details that would help an attacker are left
out; the lessons are about process.

- **Ten integration faults first seen on a devnet (December 2026).** A membership flow for Citrate Core 0.6.2
  was a set of pull requests across three repositories, each with green checks and unit tests, several
  already through independent review. The lead's log said plainly: nothing runtime-proven. A temporary
  devnet with test keys walked the member path from sign-in to a sponsored send, and the path stopped at ten
  seams. None was a failing test; each was a place where two components' tests used their own model of the
  other. This is the gap between **implemented** and **runtime-proven**, found before release because the
  ladder made the gap visible.
- **Approvals posted while a required check was red (December 2026).** A reviewer read every diff, ran the
  suites, and approved four pull requests whose secret-scanning check was red, noting the red checks as
  expected because a fix was in review. The reasoning was sound, but an approval on GitHub does not carry
  that footnote. The lead's pre-approval step read the check list on each head and stopped. The lesson
  became a rule: read the verifier's actual state before you add a signal that says it is fine.
- **A shared build directory returned another tree's result (December 2026).** To relieve memory pressure on
  a build host, lanes shared one cargo target directory. Two checkouts of the same repository then shared
  test binaries, and one lane saw a red tree's result reported for its green tree. Hosted CI caught the
  mismatch. Red reported as green is the dangerous direction, which is why "verification must be alive" also
  means "verification must be about the tree you think it is about".
- **"Does not close #N" closes #N.** A careful author wrote "does not close" before an issue number. GitHub
  parses the keyword and the number, not the negation. An independent reviewer caught it by reading the
  pull request's closing references instead of its prose. The enforcement surface is to read what the parser
  reads.
- **Review fixes that never reached the branch.** Three refreshed pull requests went green on CI, but the
  fixes their earlier reviews asked for sat on other branches and one unpushed checkout. A reviewer who read
  the old review threads before the code found it. Green CI on a head is a claim about that head only.
- **The verifier should not hold the keys (September 2026).** For four days one agent session wrote
  hardening fixes, merged them, and scored how much safer the network had become. The essay that came out of
  it argues that a builder and an adversarial reviewer run different searches and find different bugs, and
  the federation split those jobs: one team builds and holds keys, another verifies and holds none, and a
  failed verification hands back a failing test, not a patch.

## Access and canon

Public. Agentile is public-good methodology and contains no secrets. The canonical sources are
`AGENTILE.md` at the federation root and `citrate-federation/.agentile/rules/CORE_RULES.md`; the portable
skills are in [CitrateNetwork/agentile-skills](https://github.com/CitrateNetwork/agentile-skills). Per Rule 9,
this page summarizes and the canonical files govern.

## Source and verification

Linked page. Sources: `AGENTILE.md` at citrate-labs `d8693445`, `CORE_RULES.md` at citrate-federation
`18b0fe73`, the `agentile` plugin 0.1.2 in CitrateNetwork/agentile-skills at `2bdbba3`, the release truth
standard in `citrate-agentile-archive/AGENT.md`, and the case studies in citrate-labs `docs/case_studies/`.
Status: Implemented. The method is in daily use across the Citrate federation; that is a statement about
practice, not an external audit of it.
