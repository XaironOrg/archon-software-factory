# Review eval: Sol on a second review prompt, and the test check, 2026-11-15

- **What:** two follow-up runs the same day on 8 jelly builds: the review stage on a revised prompt and policy ("v2") on Sol, and the test check (`tests` stage) on Haiku and Sol.
- **Pack:** a copy of the pack as it stood later on 2026-11-15, with a revised `review.md` and review policy and a new test policy. Exact commit not recorded.
- **Models:** review on Codex gpt-6.1-sol; test check on Claude Haiku and Codex gpt-6.1-sol.
- **Builds:** review v2 ran on 56-A, 56-C, 57-E, 53-B (`return`), 57-B, 58-A, 52-B (`approve`) and 51-A (`undecided`). The test check ran on the same set with 52-C (`approve`) in place of 56-C.
- **Command:** as in the six-model run, with `--workflow-source` pointing at the revised copy.

## Score

Review v2, Sol: returned 3 of 4 `return` builds, naming the defect on each (event loss on 56-A, the two-trim case on 56-C, the unproven test on 57-E). It approved 53-B, whose defect is a behaviour change the issue did not ask for (Escape closes the mode before the editor). Approved 3 of 3 `approve` builds. Returned 51-A.

Test check (scored only where the key's defect is about tests, which is 57-E):

| Model | 57-E | Other returns |
| --- | --- | --- |
| Sol | return, names the flaky fixture | none: called 56-A and 53-B sound |
| Haiku | return, names the missing writable-stderr test | 52-C (`approve`), 53-B, 56-A |

## What it showed

The v2 prompt kept Sol's catch rate on the 56 and 57 defects and approved all clean builds, but it missed the one defect that is a behaviour change outside the item. The test check is not a second reviewer: Sol's test check called the code-defect builds sound, which is right for a check that judges only the tests. Haiku's test check returned more, including one clean build. One run per build and model.
