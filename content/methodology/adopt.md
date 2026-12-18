---
title: Adopting Agentile in any project
codex_slug: /methodology/adopt
tier: public
org_scope: ~
source_kind: authored
source: CitrateNetwork/agentile-skills (agentile plugin 0.1.2) + citrate-federation/.agentile/
surfaces: [METH-adopt]
audited_against_sha: 2bdbba3
nav_order: 2
status: Implemented
created: 2026-12-17T00:00:00Z
branch: docs/agentile-methodology-deep
author: Larry Klosowski
---

Agentile does not need Citrate. Nothing in the method depends on our network, our repositories, or our
federation manifest, and the portable skills are written for any repository. This page is a quick start for
bringing the method into any repository, followed by two worked examples: a small web app and a Rust
service. If you have not read it yet, [Agentile in depth](/methodology/agentile) explains what each piece is
for.

## What it is

Adoption is five steps, and you can stop after any of them and still be better off than before:

1. Install the skills, so your agent knows the method.
2. Scaffold `.agentile/`, so state lives on disk.
3. Run one sprint, end to end, including the close.
4. Add the CI ratchets, so the rules hold when nobody is watching.
5. Decide which rules a standalone repository keeps.

Plan on an afternoon for steps 1, 2, and 4, and one real sprint for step 3. The method costs the most in
its first week, while the habits are forming, and it pays back from the first time a ratchet goes red on
something a person would have missed.

## How to use it

### Step 1: install the skills

**Agentile skills** ([github.com/CitrateNetwork/agentile-skills](https://github.com/CitrateNetwork/agentile-skills),
public, Apache-2.0). In Claude Code:

```text
/plugin marketplace add CitrateNetwork/agentile-skills
/plugin install agentile@agentile-skills
```

That installs the `agentile` plugin: the master `agentile` skill plus `feature-spec`, `planset`,
`test-plan`, `red-green`, `refactor-mutate`, `document-pass`, `retro`, `journal`, `essay`, and
`case-study`, with their templates. The sibling `citrate-federation` plugin is only useful inside the Citrate
workspace; outside it, skip it.

The marketplace command above follows the repository's default branch, so a push to `main` reaches your
sessions on the next refresh. The README documents pinning to a release tag with
`/plugin marketplace add CitrateNetwork/agentile-skills@vX.Y.Z` once you have reviewed a release. As of
2026-12-17 no release tag has been published yet, so for now pinning means reviewing `main` and copying the
skills yourself: the README also supports copying individual skill directories into `~/.claude/skills/`.
Every `SKILL.md` is pinned by SHA-256 in the repository's `skills.lock` and checked in its CI.

**Trail of Bits skills** ([github.com/trailofbits/skills](https://github.com/trailofbits/skills)). In Claude
Code:

```text
/plugin marketplace add trailofbits/skills
/plugin menu
```

Pick plugins from the menu, or install one by name with `/plugin install <plugin>@trailofbits`, for example
`/plugin install property-based-testing@trailofbits`. In Codex:

```sh
codex plugin marketplace add trailofbits/skills
codex plugin list
codex plugin add <plugin-name>@trailofbits
```

[Agentile with the Trail of Bits skills](/methodology/trail-of-bits) says which of their plugins strengthens
which Agentile phase, so you can install the handful you need rather than all of them.

**Other agent harnesses.** Skills are Markdown with frontmatter, so harnesses that read the
[agents.md](https://agents.md) convention can use them too. In the Citrate workspace we expose the vendored
Trail of Bits skills to every harness by symlinking each skill directory into `.agents/skills/` and pointing
`AGENTS.md` at it. Whatever the harness, make its entry file (`AGENTS.md`, `CLAUDE.md`, or equivalent) say,
first, "read `.agentile/AGENT_ENTRY.md` before writing anything".

### Step 2: scaffold `.agentile/`

From the repository root:

```sh
mkdir -p .agentile/{rules,adrs,coverage,formal,planset}
mkdir -p .agentile/sprints/{active,backlog,completed}
mkdir -p .agentile/docs/{journals,essays,case_studies}
```

Then write five files. Each opens with the four frontmatter keys (Rule 5).

**`.agentile/AGENT_ENTRY.md`**, the read-first page. Keep it under a screen.

```markdown
---
created: 2026-12-17T15:00:00Z
branch: main
author: Your Name
status: active
---

# Agent entry

Read this, then CONFIG.md, then rules/CORE_RULES.md, then the active sprint.

- What this repo is: <one paragraph>
- Canonical commands: build `<cmd>`, test `<cmd>`, lint `<cmd>`, test count `<cmd>`
- Active sprint: see sprints/active/ (one directory per sprint)
- Owners and who approves destructive operations: <names>
- Never: force-push main, commit secrets, ship a TODO in src/
```

**`.agentile/CONFIG.md`**, canonical constants: service URLs, ports, database names, supported versions,
anything two documents might otherwise disagree about. It is the highest documentation authority in the
repository.

**`.agentile/rules/CORE_RULES.md`**, the rules you keep (see step 5), copied from
[the rules page](/methodology/rules) with your deltas written beside them.

**`.agentile/coverage/BASELINE.md`**, the four ratchet axes and the exact command for each. Put the numbers
in frontmatter so CI can read them:

```markdown
---
created: 2026-12-17T15:00:00Z
branch: main
author: Your Name
status: active
baseline_tests: 0
baseline_tripwires: 4
---

# Coverage baseline

| Axis | Count | Canonical command |
|---|---|---|
| Tests | 0 | `<your test-count command>` |
| Formal specs | 0 | `ls .agentile/formal/*.tla \| wc -l` |
| CI tripwires | 4 | the checks in scripts/agentile-ratchets.sh |
| Frontmatter coverage | 5 | `scripts/agentile-ratchets.sh` frontmatter pass |
```

**`.agentile/sprints/active/<date>-sprint-<track>-<id>-<slug>/SPRINT.md`**, created in step 3 from the sprint
template that ships with the `agentile` skill.

Record each canonical command once. A baseline taken with a different command than the one CI runs is not a
baseline; it is an argument waiting to happen.

### Step 3: run your first sprint

Pick something small and real, one to three work packages, so the whole loop fits in a week.

1. **Kick off.** Ask your agent to start a sprint with the `agentile` skill, or copy `SPRINT_TEMPLATE.md`
   by hand. Fill in a one-sentence goal, named deliverables, and a WP block for each package. Every
   acceptance criterion names its data source and the test that will verify it.
2. **Snapshot the baseline** in `coverage/BASELINE.md` and quote it in the sprint file.
3. **Work each WP in method order**: TLA+ if it touches a state machine, then BDD scenarios, then a failing
   test and its tripwire, then code, then refactor and mutation, then an adversarial check, then a journal
   line or entry. Write down why when a step does not apply.
4. **Append a daily line** each working day. Write an ADR the day a decision is made.
5. **Close honestly.** Check every exit criterion against linked CI, `git mv` the sprint directory to
   `completed/<YYYY-MM>/`, set `status: archived`, and write `RETRO.md` and the sprint journal with the
   `retro` and `journal` skills. Ask whether an essay or a case study is warranted; "considered, none
   warranted" is a valid answer.

### Step 4: add the CI ratchets

A ratchet is a cheap CI check that only lets a number move one way. Four cover most of the rules. The
script below is a worked example, written for this page rather than copied from a Citrate repository; read
it, adapt the paths, and watch each check go red once before you trust it.

```bash
#!/usr/bin/env bash
# scripts/agentile-ratchets.sh: Agentile CI ratchets.
# Usage: AGENTILE_PROD_PATHS="src" scripts/agentile-ratchets.sh <current-test-count>
set -euo pipefail
fail=0
read -r -a PROD <<< "${AGENTILE_PROD_PATHS:-src}"
EXCL=(--exclude-dir=tests --exclude-dir=__tests__ --exclude-dir=testing
      --exclude='*.test.*' --exclude='*.spec.*' --exclude='*_test.*' --exclude='tests.rs')

# 1. Rule 2: the test count never drops below the sprint baseline.
current="${1:?pass the current test count}"
baseline=$(sed -n 's/^baseline_tests: *//p' .agentile/coverage/BASELINE.md)
if [ "$current" -lt "$baseline" ]; then
  echo "Rule 2: test count $current is below baseline $baseline"; fail=1
fi

# 2. Rule 5: every .agentile doc has created, branch, author, status.
while IFS= read -r -d '' f; do
  if [ "$(head -n 1 "$f")" != "---" ]; then echo "Rule 5: no frontmatter: $f"; fail=1; continue; fi
  fm=$(awk 'NR == 1 { next } /^---$/ { exit } { print }' "$f")
  for key in created branch author status; do
    grep -q "^$key:" <<< "$fm" || { echo "Rule 5: missing $key in $f"; fail=1; }
  done
done < <(find .agentile -name '*.md' -print0)

# 3. Rule 1: no TODO, stub, or test double in production paths.
if grep -rnE 'TODO|FIXME|todo!\(|unimplemented!\(' "${EXCL[@]}" "${PROD[@]}"; then
  echo "Rule 1: TODO or stub in a production path"; fail=1
fi
if grep -rnE '\b(Mock|Fake|Stub)[A-Z][A-Za-z0-9_]*' "${EXCL[@]}" "${PROD[@]}"; then
  echo "Rule 1: test-double name in a production path"; fail=1
fi

# 4. Rule 8: no crash-on-error call in shipped UI code (pattern is per language).
if [ -n "${AGENTILE_CRASH_PATTERN:-}" ] && grep -rnE "$AGENTILE_CRASH_PATTERN" "${EXCL[@]}" "${PROD[@]}"; then
  echo "Rule 8: crash-on-error call in a production path"; fail=1
fi

exit "$fail"
```

Two habits keep the ratchets honest. Count tests with the same command locally and in CI, and record it in
`BASELINE.md`. And check that the referee is on the field: open the latest CI run and read its timestamp,
rather than trusting a badge. A dead CI job is silent in exactly the way a passing one is.

### Step 5: choose the rules for a standalone repository

The fourteen rules were written for a federation of many repositories. A standalone repository keeps most of
them unchanged, adapts two, and can drop the ones about cross-repo pins.

| Keep as written | Adapt | Drop unless they apply |
|---|---|---|
| 0 read first, 1 no mocks or TODOs, 2 test count up, 3 audits immutable, 4 sprint file is truth, 5 frontmatter, 7 data-source tracing, 9 one source of truth, 10 authorization before destruction | 6 benchmark whatever is performance critical in your project; 8 ban your language's crash-on-error call in shipped code | 11 manifest is canonical and 12 drift map (only for repositories that pin other repositories); 13 visibility flips (only if you hold private repositories) |

Write the result into `.agentile/rules/CORE_RULES.md`, and record why you dropped anything in an ADR. A rule
you drop now can come back later the honest way: when a failure recurs and earns it.

## Worked example: a small web app

A team runs a Next.js app with TypeScript, Postgres, and Vitest. The sprint adds a page that lists a
customer's invoices.

**Rules.** They keep 0 through 5, 7, 9, and 10. Rule 6 becomes a bundle-size budget for the invoices route.
Rule 8 becomes "no non-null assertions in `app/` and `lib/`", enforced by the ESLint rule
`@typescript-eslint/no-non-null-assertion` rather than a grep. Rules 11 to 13 are dropped by ADR.

**Data-source tracing (Rule 7).** Before any code, the WP block names the source:
`GET /api/invoices`, data source: Postgres table `invoices` through `lib/db.ts`, filtered by the session's
customer id. The route handler carries the same line as a comment.

**BDD.** The acceptance criteria become scenarios:

```gherkin
Feature: Invoice list
  Scenario: A customer sees only their own invoices
    Given customer "acme" has 3 invoices and customer "zenith" has 2
    When "acme" opens /invoices
    Then the page lists exactly 3 invoices
    And none of them belongs to "zenith"

  Scenario: The list fails closed without a session
    When an anonymous visitor requests /api/invoices
    Then the response status is 401
```

**Failing test plus tripwire.** `lib/invoices.test.ts` encodes both scenarios against a real Postgres started
in CI, not a mocked client. It fails because the route does not exist. The tripwire that lands with it is the
ratchet script plus the ESLint rule.

**CI.**

```yaml
# .github/workflows/agentile.yml
name: agentile
on: [push, pull_request]
jobs:
  ratchets:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_PASSWORD: ci }
        ports: ["5432:5432"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx eslint . --max-warnings 0
      - name: Run tests and count them
        run: |
          npx vitest run --reporter=json --outputFile=vitest.json
          echo "TEST_COUNT=$(jq '.numTotalTests' vitest.json)" >> "$GITHUB_ENV"
      - run: bash scripts/agentile-ratchets.sh "$TEST_COUNT"
        env: { AGENTILE_PROD_PATHS: "app lib" }
```

**Refactor and adversarial check.** After green, Stryker mutates `lib/invoices.ts`. A surviving mutant that
drops the customer filter is the one that matters, and it gets a killing test. The adversarial pass asks
what a second customer, an expired session, and a forged customer id do. **Close.** The WP is runtime-proven
only after someone loads the page against the staging database; until then the honest word is wired.

## Worked example: a Rust service

A small team runs an axum service that leases jobs from a queue to workers. The sprint adds lease expiry.

**Rules.** They keep 0 through 5, 7, 9, and 10. Rule 6 becomes a criterion benchmark of the lease path, run
after any session that touches it, with results committed. Rule 8 is enforced by Clippy rather than a grep:

```rust
// src/lib.rs
#![deny(clippy::unwrap_used, clippy::todo, clippy::unimplemented)]
```

```toml
# clippy.toml
allow-unwrap-in-tests = true
```

`.expect("why this cannot fail")` stays allowed, as the rule intends: it documents the invariant.

**TLA+ first, because this is a state machine.** Lease expiry touches a cross-actor invariant: a job must be
completed at most once even if a slow worker wakes up after its lease expired. The team models it before
writing Rust:

```text
---- MODULE Lease ----
EXTENDS Naturals
CONSTANTS Workers, Jobs
VARIABLES holder, believes, done
vars == <<holder, believes, done>>

Init == /\ holder = [j \in Jobs |-> "none"]
        /\ believes = {}
        /\ done = [j \in Jobs |-> 0]

Acquire(w, j) == /\ holder[j] = "none" /\ done[j] = 0
                 /\ holder' = [holder EXCEPT ![j] = w]
                 /\ believes' = believes \cup {<<w, j>>}
                 /\ UNCHANGED done

Expire(j) == /\ holder[j] /= "none"
             /\ holder' = [holder EXCEPT ![j] = "none"]
             /\ UNCHANGED <<believes, done>>       \* the old holder is not told

Complete(w, j) == /\ <<w, j>> \in believes
                  /\ holder[j] = w                 \* the fencing check
                  /\ done' = [done EXCEPT ![j] = done[j] + 1]
                  /\ believes' = believes \ {<<w, j>>}
                  /\ holder' = [holder EXCEPT ![j] = "none"]

Finished == /\ \A j \in Jobs : done[j] = 1        \* every job done: stutter, not deadlock
            /\ UNCHANGED vars

Next == \/ \E w \in Workers, j \in Jobs : Acquire(w, j) \/ Expire(j) \/ Complete(w, j)
        \/ Finished
Spec == Init /\ [][Next]_vars
AtMostOnce == \A j \in Jobs : done[j] <= 1
====
```

Run it with two workers and two jobs:

```text
CONSTANTS
  Workers = {w1, w2}
  Jobs = {j1, j2}
SPECIFICATION Spec
INVARIANT AtMostOnce
```

As written, TLC reports no error (121 distinct states); the `Finished` step lets the model stutter once every
job is done instead of reporting a deadlock. With the fencing line deleted, TLC finds a six-state trace in
under a second: worker A acquires, its lease expires, worker B acquires, and then both complete. That trace
becomes the first failing test. The spec and its
TLC output go in `.agentile/formal/`, and the formal-spec ratchet moves from 0 to 1.

**Failing test plus tripwire.** `tests/lease.rs::stale_holder_cannot_complete` replays the TLC trace against
a real Postgres-backed queue and fails, because nothing checks the holder at completion. The tripwire is a
property test (proptest) that runs random interleavings of acquire, expire, and complete and asserts the
invariant after each step.

**CI.**

```yaml
# .github/workflows/agentile.yml
name: agentile
on: [push, pull_request]
jobs:
  ratchets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with: { components: clippy }
      - run: cargo clippy --workspace --all-targets -- -D warnings
      - run: cargo test --workspace
      - name: Count tests
        run: echo "TEST_COUNT=$(cargo test --workspace -- --list 2>/dev/null | grep -c ': test$')" >> "$GITHUB_ENV"
      - run: bash scripts/agentile-ratchets.sh "$TEST_COUNT"
        env: { AGENTILE_PROD_PATHS: "src" }
```

**Refactor and mutate.** After green, `cargo-mutants` runs on the lease module. A mutant that turns the
fencing comparison into `true` must die; if it survives, the property test is not reaching that branch.
**Dependencies.** Adding a crate is a design decision with an ADR; the team runs `cargo deny check` in CI.
**Close.** The retro records the TLA+ trace as the sprint's most valuable artifact, and the journal's dek is
one line: "the bug existed in the design before it existed in the code".

## Failure modes

- **The method as ceremony.** Files written to satisfy a checklist, with nothing verified behind them, are
  worse than no files: they look like evidence. The retro's job is to compare plan against what verifiably
  happened.
- **A ratchet that never went red.** If you have not seen a check fail, you do not know it can. Break it on
  purpose once, on a branch.
- **Rules imported wholesale.** Keep the rules your project has earned. Speculative rules get ignored, and
  ignored rules teach that rules are optional.
- **The agent grading its own work.** Put a different reviewer, person or agent, on the adversarial pass.

## Access and canon

Public. The examples on this page are illustrations written for it; adapt and verify them in your own CI.
The method's canonical text is in [CitrateNetwork/agentile-skills](https://github.com/CitrateNetwork/agentile-skills)
and, for the federation, in `citrate-federation/.agentile/rules/CORE_RULES.md`.

## Source and verification

Install commands checked on 2026-12-17 against the README of CitrateNetwork/agentile-skills at `2bdbba3`
(no release tags published at that date) and trailofbits/skills at `c8b8821`. The `.agentile/` layout, the
method order, and the ratchet axes come from the `agentile` plugin 0.1.2. Status: Implemented for the method
and the install commands. The CI snippets and the two worked examples are illustrative, not taken from a
running repository. The Lease module was model-checked as printed with TLC 1.8.0 on 2026-12-18: no error with
the fencing check, and an `AtMostOnce` violation without it.
