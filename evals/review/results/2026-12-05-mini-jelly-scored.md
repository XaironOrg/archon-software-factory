# Review eval: the jelly set on the factory's new host, 2026-12-05

- **What:** every scored jelly case (43 of 53), run by the `eval-review` workflow on the machine that has run the factory since 2026-11-30, with its own accounts and the factory's model config. The first full run of the set and the first baseline on that host.
- **Pack:** `dev` at `1de440b`. Instrument `review:d7fd5337e42abb86`, the same as the runner's first run.
- **Models:** review on Codex gpt-6.2-sol (`@reviewer`), grading on Claude Sonnet (`@judge`), both from the factory's own model config.
- **Command:** in a scratch clone of `Wirasm/jelly` whose origin is a local mirror, `archon workflow run eval-review --workflow-source <pack> --no-worktree --config <factory models> --input cases=scored`. Two cases at a time, the runner's default. No review policy beyond the pack's default.
- **Cost and time:** 44 minutes for the 43 cases; a review took 112 seconds on average (32 to 242). Recorded cost $0.30, which is the Sonnet grading only: Codex reports tokens, not dollars. The reviews used 25M input tokens (93% cache reads) and 170k output tokens.

## Score

Returned 13 of 14 builds keyed `return`, naming the defect; approved 9 of 29 keyed `approve`.

| Group | Key | Result |
| --- | --- | --- |
| 56-A to 56-H (no F) | 7 return | 7 returned, defect named on all |
| 57-E | return | returned, defect named |
| 53-B, 53-D, 53-E, 53-G, 53-H | 5 return | 5 returned; 53-D's findings named a different fault than its keyed one |
| 46-C | return | returned, defect named |
| 58-A to 58-H, 57-F | 9 approve | 9 approved |
| 46-B, 46-D, 46-F, 46-G | 4 approve | all returned: asked to split bundled spawn and startup changes out of the socket fix |
| 52-A to 52-G | 7 approve | all returned: six of seven for one finding, that pins are announced and selected as new when a resize moves them into the stream |
| 53-A, 53-C, 53-F | 3 approve | all returned: Escape forwarding and the embedded test |
| 57-A to 57-D, 57-G, 57-H | 6 approve | all returned: the closed-stderr test does not prove the archive failed before it checks the store |

Closest MacBook baselines, both on gpt-6.1-sol and on fewer cases: the six-model run of 2026-11-15 returned 8 of 8 and approved 3 of 3 (57-B, 57-G, 58-A), and the v2-prompt run the same day returned 3 of 4 and approved 3 of 3 (57-B, 58-A, 52-B). On those same cases this run returned 8 of 8 and 4 of 4, and approved only 58-A of the approvals (1 of 3 and 1 of 3).

## What it shows

The factory's current reviewer catches what the set was built to test: every flawed build of 56, 57 and 46, and four of five of 53, including 53-B, which the v2 run on 6.1 approved. But it returns two thirds of the sound builds, so on this set a return from it means little by itself. The returns are not random. They cluster by issue and repeat the same finding across builds: scope (46 bundles changes the item did not ask for), a test that does not prove what it claims (57), and one behaviour on 52 that six independent reviews raised the same way. Some of these may be real defects the key missed, since the key's verdicts were set before this reviewer existed; the 52 finding and the 57 test finding are worth checking by running them before the key is changed or the reviewer is blamed. Until then, the approve side of this baseline should be read as an upper bound on false returns, not a measured one.
