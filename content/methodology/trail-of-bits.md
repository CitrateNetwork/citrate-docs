---
title: Agentile with the Trail of Bits skills
codex_slug: /methodology/trail-of-bits
tier: public
org_scope: ~
source_kind: authored
source: trailofbits/skills + CitrateNetwork/agentile-skills + citrate-labs .agents/skills
surfaces: [METH-tob]
audited_against_sha: c8b8821
nav_order: 3
status: Implemented
created: 2026-12-17T00:00:00Z
branch: docs/agentile-methodology-deep
author: Larry Klosowski
---

Agentile decides when work gets checked and what record it leaves. The Trail of Bits skills supply expert
searches to run at those moments: building context before review, property and mutation testing, static
analysis, fuzzing, and audits of cryptographic code. This page maps each Agentile phase to the skills that
strengthen it and walks one work package through the whole loop.

**Skills packages.**
[github.com/CitrateNetwork/agentile-skills](https://github.com/CitrateNetwork/agentile-skills) carries the
method; [github.com/trailofbits/skills](https://github.com/trailofbits/skills) carries the security and
testing skills. Install commands for both are on the [adoption page](/methodology/adopt#step-1-install-the-skills).

## What it is

The two packages answer different questions. The Agentile skills ask "is this claim verified, and where is
the record?" The Trail of Bits skills ask "what would an experienced security reviewer look for here?" On
their own, the first can produce a well-documented sprint that nobody attacked, and the second can produce
findings with nowhere durable to land. Together, every finding has a home: a failing test in a work package,
an ADR, a tripwire in CI, or a case study with an enforcement surface.

In the Citrate workspace we vendor the Trail of Bits marketplace at `.claude/plugins/marketplaces/trailofbits`
and expose its skills to every agent harness through `.agents/skills/` (73 skills from 39 plugins at the time
of writing). The upstream repository has since added plugins our vendored copy does not carry yet, among them
`rust-review`, `patching-bugs`, `post-patch-validation`, and `regression-hunt`; they are noted below where
they fit.

A skill guides an agent through a careful search. It is not an external audit, and a clean run is a
statement about what that search covered, not a clean bill of health.

## Reference

### Phase to skill map

| Agentile phase | Trail of Bits plugin (skill) | What it adds |
|---|---|---|
| Planning and feature spec | `audit-context-building` | Line-by-line context on the code you are about to change, before anyone looks for bugs in it. |
| Planning, contracts in scope | `entry-point-analyzer` | The state-changing entry points of a smart contract system, sorted by access level. Built for contract code (Solidity, Vyper, Solana, Move, TON, CosmWasm); skip it with a written reason elsewhere. |
| Planning and review | `spec-to-code-compliance` | Checks code against the document that specifies it: contracts, C and C++, services, and firmware. Pairs with Agentile's spec-first acceptance criteria. |
| Design review (ADR) | `sharp-edges` | Error-prone APIs, dangerous configuration, and designs that make the insecure path the easy one. |
| Design review (ADR) | `insecure-defaults` | Fail-open defaults: hardcoded secrets, permissive settings, a service that runs insecurely when a variable is unset. |
| Dependency add (ADR) | `supply-chain-risk-auditor` | Advisories, abandoned upstreams, publisher concentration, install scripts. Covers npm, PyPI, and Go; for Rust crates, pair the ADR with `cargo deny` or `cargo audit`. |
| Test plan | `property-based-testing` | Properties instead of examples: Hypothesis, fast-check, proptest, and Echidna or Medusa for Solidity invariants. |
| Test plan, parsers | `testing-handbook-skills` (`cargo-fuzz`, `libfuzzer`, `aflpp`, `atheris`, `ruzzy`, `libafl`, `ossfuzz`, `harness-writing`, `fuzzing-dictionary`, `coverage-analysis`) | Fuzz harnesses for anything that consumes untrusted bytes, and coverage to see what the harness reaches. |
| Failing test plus tripwire | `semgrep-rule-creator`, `variant-analysis` | Turns one finding into a class-level rule, and hunts the same pattern elsewhere. A custom Semgrep rule in CI is a tripwire in Agentile's sense. |
| Refactor and mutate | `mutation-testing` | Configures mewt or muton campaigns and triages surviving mutants. |
| Refactor and mutate | `trailmark` (`genotoxic`) | Graph-informed mutation triage: uses the call graph to separate equivalent mutants from real gaps and to suggest fuzz targets. |
| Adversarial check, cryptographic code | `constant-time-analysis`, `testing-handbook-skills` (`constant-time-testing`, `wycheproof`) | Timing side channels introduced by source or compiler, and known-answer vectors for cryptographic primitives. |
| Adversarial check, secrets in memory | `zeroize-audit` | Missing zeroization of keys and passwords, and wipes the compiler removed, in C, C++, and Rust. |
| Adversarial check, language review | `c-review`, and upstream `rust-review` | Language-specific security review, including the safe and unsafe boundary and panic paths in Rust. |
| Pull request review | `differential-review` | Security review of the diff with git history and blast radius. Run it as someone other than the author. |
| Pull request review | `second-opinion`, `fp-check` | An independent model's review of the change, and a disciplined false-positive check before a finding is filed. |
| CI | `static-analysis` (`semgrep`, `codeql`, `sarif-parsing`) | Semgrep and CodeQL scans and SARIF processing; the CI half of the ratchets. |
| CI that runs agents | `agentic-actions-auditor` | Reviews GitHub Actions workflows that invoke coding agents for prompt-injection paths. |
| Bug-fix WPs | upstream `patching-bugs`, `post-patch-validation`, `regression-hunt` | Reproduce one known bug, patch it with proof, then look for missed variants and regressions. |

### Where the findings go

| Finding | Agentile home |
|---|---|
| A defect in the current WP | A failing test in that WP, fixed red to green. |
| A defect outside the WP | A named follow-up or a backlog item, never a silent fix in the same diff. |
| A class of defect | A tripwire: a Semgrep rule, lint, or grep gate in CI, seen red once. |
| A design trade-off | An ADR, the day it is decided. |
| A pattern worth keeping | A case study with an enforcement surface, or a journal entry. |
| A surviving mutant you accept | A written reason in the sprint file's notes. |

## How to use it

### One work package, end to end

This walk-through is illustrative, modelled on the kind of key-handling work a desktop account manager
needs. **WP-3: an encrypted key file.** The app stores a signing key on disk, encrypted under a passphrase.
Acceptance criteria name the data source (a file under the app's data directory, format specified in
`.agentile/planset/02_KEYFILE_FORMAT.md`) and the verifying tests.

1. **Plan.** Run `audit-context-building` on the existing key module to map who reads key material, where
   it crosses a process boundary, and which functions assume a valid file. Record the trust boundaries in
   the WP block. `entry-point-analyzer` does not apply (no contract code), and the WP says so.
2. **Design review.** Draft the API and the ADR, then run `sharp-edges` on the draft: does
   `open(path, passphrase: &str)` make it easy to keep the passphrase in an ordinary `String`, or to skip the
   authentication check? Run `insecure-defaults`: what happens if the KDF cost is unset, or the file is
   created world-readable? The ADR records the answers: a typed `Passphrase` that wipes on drop, an explicit
   KDF parameter set, files created `0600`, and failure (not a weaker default) when anything is missing.
3. **Dependency add.** The ADR chooses a key-derivation crate. `supply-chain-risk-auditor` does not parse
   Cargo, so the ADR records `cargo deny check` and `cargo audit` output instead, plus the maintainer
   picture for the crate.
4. **Method order.** TLA+ does not apply: there is no cross-actor state, and the WP says so. BDD scenarios
   cover create, open, wrong passphrase, truncated file, and a file from a newer format version.
5. **Test plan.** `property-based-testing` produces the properties: open after create returns the same key;
   a wrong passphrase always errors; flipping any single bit of the file always errors, never returns a
   different key. `wycheproof` vectors cover the cipher. `cargo-fuzz` with `harness-writing` gives a fuzz
   target for the file parser, seeded with a dictionary of the format's field names.
6. **Red.** The property tests and the parser fuzz target are written and fail, because the module does not
   exist. The tripwire is a custom rule from `semgrep-rule-creator` that bans comparing authentication tags
   with `==` anywhere in the crate. It is seen red once on a branch before it joins CI.
7. **Green.** The smallest implementation that passes. No mocks, no TODOs, no `.unwrap()` in the module.
8. **Refactor and mutate.** On green, tidy the code without touching an assertion. Then a
   `mutation-testing` campaign over the module. `genotoxic` triages the survivors: one mutant that weakens
   the KDF parameter check survives, which is a real gap, so a killing test is written red first. Another is
   an equivalent mutant in an error message and is accepted in writing.
9. **Adversarial check on the cryptographic code.** `constant-time-analysis` on the tag comparison and the
   decoding path. `zeroize-audit` confirms the passphrase and derived key are wiped and that the compiler did
   not remove the wipe. The fuzz target runs for a fixed budget on a build host; the corpus is committed and
   the hours are recorded.
10. **Pull request review.** A reviewer who did not write the code runs `differential-review` on the diff and
    `spec-to-code-compliance` against the format document. Findings become failing tests on the branch, not
    review comments that drift.
11. **CI.** `static-analysis` runs Semgrep, with the new custom rule, and CodeQL on the pull request. The
    Agentile ratchets confirm the test count went up and no TODO, stub, or unwrap landed.
12. **Document pass and claims.** The sprint file lists the new tests by name, the commits, the mutation
    numbers, and the fuzz hours. The claim is graded at its evidence: "implemented, property-tested, fuzzed
    for a recorded budget, reviewed by a second agent", not "secure". Until a release build opens a real key
    file on a user's machine, the honest rung on the ladder is wired, not runtime-proven.
13. **Journal.** One entry, with a dek such as "the API made the unsafe path shorter than the safe one, and
    sharp-edges found it before the code did".

### How we use it at Citrate

The federation applies the same pairing in its hardening work. Reviews run in a lane separate from the one
that wrote the code, a practice argued in the essay "The verifier should not hold the keys". Findings are
fixed in private and recorded publicly only as dated, immutable audit documents and as tripwires, so the
public record says what class of mistake is now caught without describing how to exploit it.

## Design rationale

The Trail of Bits skills are specialist searches, and specialist searches need a schedule. Agentile provides
the schedule (design review before code, property tests in the plan, mutation after green, differential
review before merge) and the place each result must land. Without that, a skill tends to run once, near the
end, when the findings are most expensive to act on.

## Access and canon

Public. Plugin names and install commands come from the Trail of Bits README; when this page and that README
disagree, the README wins. The Agentile phases come from the `agentile` plugin in
[CitrateNetwork/agentile-skills](https://github.com/CitrateNetwork/agentile-skills).

## Source and verification

Plugin list and install commands checked on 2026-12-17 against trailofbits/skills at `c8b8821`, and the
Citrate vendored copy at citrate-labs `.claude/plugins/marketplaces/trailofbits` and `.agents/skills/`.
Status: Implemented for the mapping and the vendored set. The WP-3 walk-through is illustrative and does not
describe a specific Citrate change.
