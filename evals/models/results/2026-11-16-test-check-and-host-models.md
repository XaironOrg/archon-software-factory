# Models: the test check and the host step on several models, 2026-11-16

- **What:** same-commit comparisons made by hand on real coleam00/Archon changes, before `bench.sh` existed. Each model ran the same stage prompt on the same commit with the same inputs. No key: the findings were checked by hand afterwards.
- **Pack:** the factory's test check and host step as of 2026-11-16; commits not recorded.
- **Models:** test check on Claude Haiku and Sonnet, Codex gpt-6.1-sol and gpt-6.1-terra (gpt-6-luna was refused by Codex on that account); host step on Claude Sonnet and Opus and Codex gpt-6.1-sol.

## Score

Test check, issue 5682 (PR 5727, test cleanup): Sonnet inside the run said sound in 4.5 minutes; Haiku on the same commit returned two findings, each backed by a break it applied, in 11.3 minutes.

Test check, issue 5684 (PR 5728, test cleanup of five packages), untold:

| Model | Outcome | Findings | Time |
| --- | --- | --- | --- |
| Haiku | return | 6 (4 held when checked) | 22 min, $3.72 |
| Sonnet | sound | 0 | 11.8 min (inside the run) |
| Sol | sound | 0 | 8.7 min |
| Terra | return | 1 (not one of Haiku's six; not verified) | 1.7 min |

Host step, PR 5801 (six bot review threads, same commit and prompt): Sonnet ($0.47) held five by reading and declined the one on the item's core promise; Sol held seven, five by running something, the core one among them; Opus ($1.18) held five by reading, the core one among them, and declined two as speculative guards.

## What it showed

On two of two commits Haiku found real test gaps that Sonnet missed, at 2 to 2.5 times the time, but it also broke on structured output four times on large changes. The test check stayed on Haiku with a retry on a broken report, and later moved to Sonnet. On the host step the two stronger models agreed on the serious thread and Sonnet missed it; only Sol ran proofs. One commit each: first looks, not results.
