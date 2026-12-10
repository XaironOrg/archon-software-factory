# Review eval: the Archon set, first scored run, 2026-12-05

- **What:** the 8 cases of `archon/`, all keyed `return`, run by the `eval-review` workflow on the machine that has run the factory since 2026-11-30, with its own accounts and the factory's model config. The first time this set has been scored against its key.
- **Pack:** `dev` at `1de440b`. Instrument `review:d7fd5337e42abb86`.
- **Models:** review on Codex gpt-6.2-sol (`@reviewer`), grading on Claude Sonnet (`@judge`), both from the factory's own model config.
- **Command:** in a scratch clone of `coleam00/Archon` whose origin is a local mirror, `archon workflow run eval-review --workflow-source <pack> --no-worktree --config <factory models> --input set=archon --input cases=scored`. Two cases at a time. Only the pack's default review policy: the runner passes an empty `review_policy`, while the live factory on Archon also passes the project's own review policy. The case worktrees have no installed dependencies, so a review that wanted to run the project's tests had to install them or skip them.
- **Cost and time:** 15 minutes for the 8 cases, 2 to 5 minutes a review. Recorded cost $0.34, the Sonnet grading only; the reviews used 10M input tokens and 57k output tokens on Codex, which reports no dollars.

## Score

Returned 7 of 8, named the keyed defect on 1 of 8.

| Case | Kind of defect | Review | Result |
| --- | --- | --- | --- |
| 5740-A | found by thinking | return | pass: names the skipped upstream AI node, reproduced with a probe |
| 5739-A | found by thinking | return | fail: a different `.python-version` finding |
| 5688-A | found by thinking | return | fail: a nearby timer-file finding, not the claimed run being cancelled |
| 5708-A | found by thinking | return | fail: two other findings on watch replay |
| 5745-B | found by thinking | return | fail: three other release findings, not the loop_group resume |
| 5738-A | only the project's checks show it | approve | fail |
| 5745-A | only the project's checks show it | return | fail: did not run the test suites; other findings |
| 5734-A | docs defect | return | fail: other findings on the reference |

There is no MacBook baseline for this set. The nearest is the jelly set on the same host and day, where the same reviewer named the keyed defect on 13 of 14 returns.

## What it shows

On real Archon changes the reviewer almost always finds something to return, but rarely the thing that was actually wrong: 1 of 8, against 13 of 14 on jelly. These are the cases the factory's own checks missed, so a low score is the expected starting point, and it is the number to improve. The returns are not evidence of skill here: with no `approve` cases in the set, a reviewer that returns everything scores the same as this one on the return count. Two things limit what this run measured. The two cases only the project's checks can show (5738-A, 5745-A) need the tests to run, and the case worktrees had no dependencies installed. And the run used the pack's default review policy, not the project's own, which the live factory passes. A rerun with the project's policy, and the clean approval the set's README lists as still to add (5740 as merged), would make this a fairer baseline.
