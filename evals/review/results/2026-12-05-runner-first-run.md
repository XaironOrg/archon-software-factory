# Review eval: first run of the runner, 2026-12-05

- **What:** the first run of the `eval-review` workflow, on two jelly cases, to prove it works end to end. A plumbing run, not a baseline.
- **Pack:** `dev` at `c278062` with the runner added. Instrument `review:d7fd5337e42abb86` (hash of the review prompt and the pack's review policy).
- **Models:** review on Claude Sonnet (`@reviewer` set to sonnet in a scratch config), grading on Claude Sonnet (`@judge`).
- **Command:** in a scratch clone of `Wirasm/jelly` whose origin is a local mirror, `archon workflow run eval-review --workflow-source <pack> --no-worktree --input cases="58-A 46-C"`.
- **Cost:** $0.46, 272k input and 5k output tokens, 41 seconds for both cases.

## Score

| case | key | review | result |
| --- | --- | --- | --- |
| 46-C | return | return | pass: the first finding names the two files the base had deleted |
| 58-A | approve | approve | pass |

Returned 1 of 1 builds keyed return, naming the defect; approved 1 of 1 keyed approve.

## What it showed

The runner works: each case got its own worktree at the base with the build applied, the real review stage ran on it, the grading ran only on the return, and `sf.eval_review_pass` recorded both cases under the review's model. The two cases are the easy end of the set (a one-line docs fix, and a build that re-adds deleted files), so the score says nothing about the review's quality. On 2026-11-15 Sonnet approved all eight `return` builds it saw, on an earlier review prompt; whether the current prompt changes that needs the full set.
