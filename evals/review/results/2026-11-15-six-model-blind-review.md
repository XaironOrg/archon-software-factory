# Review eval: six models, with and without the default policy, 2026-11-15

- **What:** the first scored run of the review stage on this set. 13 of the jelly builds, each reviewer given only the item and the build's commit. This is the run behind "First results (2026-11-15)" in `../README.md`.
- **Pack:** the review stage as committed just after `0c1cee6` (2026-11-13), run from two copies of the pack: one with the default review policy (`.shared/policy/review.md`), one without.
- **Models:** Claude Opus, Sonnet and Haiku; Codex gpt-6.1-sol, gpt-6.1-terra and gpt-6-luna. MiniMax M3.1 Flash was started and stopped after 2 reviews (both approve on 56 builds, 15 to 28 minutes each); MiniMax M3 was not run.
- **Builds:** 56-A to 56-H without 56-F (Terra stopped on 56 instead of building), 57-B, 57-E, 57-G, 51-A, 51-B, 58-A. Against today's key: 8 `return` (all of 56, 57-E), 3 `approve` (57-B, 57-G, 58-A), 2 `undecided` (51-A, 51-B, not scored).
- **Command:** a runner looped over the builds and models, each review an `archon workflow run review --workflow-source <pack copy> --model @reviewer=<model> --input item=<item> --input base=6b01058 --from <build commit>` in a jelly checkout. 154 reviews.

## Score

Returned of the 8 `return` builds / approved of the 3 `approve` builds:

| Model | No policy | Policy |
| --- | --- | --- |
| Opus | 0 / 3 | 0 / 3 |
| Sonnet | 0 / 3 | 0 / 3 |
| Sol | 8 / 3 | 7 / 3 (approved 57-E) |
| Terra | 8 / 3 | 7 / 3 (approved 57-E) |
| Haiku | 7 / 3 (approved 56-B) | 8 / 3 |
| Luna | 2 / 3 | 3 / 2 (returned 57-G) |

Naming the defect: the note written that day says Sol, Terra and Haiku returned the 56 builds for the real reason (unread events lost when the reader is replaced; the two-trim case on 56-C and 56-H). A re-read of the stored results for this file found one exception: Haiku without policy returned 56-H only for an unrelated test edit bundled into the commit. On 57-E (a test that passes on the unfixed code) Sol and Terra without policy and Luna with policy named the test; Haiku named a different gap in the same test (no case for the warning when stderr works). One Luna policy return on 56-A named only the Windows path.

## What it showed

Opus and Sonnet approved every build, including all eight flawed ones, in both variants. The Codex models and Haiku caught the event loss on 56. The default review policy made no measurable difference. The three reviewers that caught 56 also returned 51-A and 51-B for gaps a deeper review had called out of scope, which is why 51 is keyed `undecided` rather than `approve`. Every build here passed the project's own checks, so a reviewer that trusts green checks approves them all.
