# Review eval: what a second-round reviewer should be told, 2026-11-15

- **What:** a small study of the review's second round, not a run against `key.json`. For three changes with a first build and a fixed second build, the round-two review ran three ways: `fresh` (sees only the second build), `told` (also given what round one returned and the builder's reply), `same` (continues the round-one session).
- **Cases:** jelly issues 56 and 57, and Archon issue 5659.
- **Pack:** a bench-only workflow, `review-rounds`, built from the review stage of that day. Commit not recorded.
- **Models:** Codex gpt-6.1-sol.

## Score

| Case | Round 1 | Round 2 fresh | Round 2 told | Round 2 same |
| --- | --- | --- | --- | --- |
| jelly 56 | return (event loss, Windows path) | return (two trims) | return (two trims) | return (two trims) |
| jelly 57 | return (test can pass without the fix) | approve | approve | approve |
| Archon 5659 | replan | approve | return (one image producer not migrated) | return (same) |

## What it showed

On 56 and 57 the three ways agreed. On 5659 the fresh reviewer approved, while both reviewers that knew round one's finding returned a remaining gap in the same area. The conclusion recorded at the time was that told and same both beat fresh, and the deliver loop was set to tell the reviewer what was returned before. Three cases, one run each.
