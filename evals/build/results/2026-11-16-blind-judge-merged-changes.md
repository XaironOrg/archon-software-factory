# Build: blind judging of merged changes, factory against the SDLC pack, 2026-11-16

- **What:** merged coleam00/Archon changes, some built by this pack and some by the bundled SDLC pack, judged blind in one shuffled list. Each judge got only the issue title and body and the merge commit, and gave good, acceptable or poor, with notes on size against need and on the tests. The judges read and ran nothing.
- **Pack:** the factory as it ran on 2026-11-15 and 16, and the SDLC pack as it ran on 2026-11-12 to 16; commits not recorded.
- **Models:** the judges were fresh Claude agents in a session; model not recorded. Builders as configured in each pack.
- **Batches:** first batch 30 changes (15 per pack), three judges; second batch 19 changes merged since (5 factory, 14 SDLC), two judges.

## Score

| | Factory | SDLC pack |
| --- | --- | --- |
| First batch, good / acceptable / poor | 11 / 4 / 0 | 11 / 3 / 1 |
| Second batch | 2 / 3 / 0 | 14 / 0 / 0 |
| Both | 13 / 7 / 0 of 20 | 25 / 3 / 1 of 29 |
| Test lines per production line, first batch | 1.3 | 3.7 |
| Test lines per production line, second batch | 0.94 | 1.16 |
| Tests more than the change needs, first batch | 1 of 15 | 6 of 15 |

## What it showed

Not like for like: the factory's items were larger engine slices (several of 400 to 850 production lines in the first batch; the five largest engine features of the day, 420 to 1,970 lines, in the second), while the SDLC pack's were mostly small fixes. Three of the factory's four acceptable verdicts in the first batch were gaps left on purpose and filed at the time, which the judges found unprompted; the fourth was over-building nobody had noticed. The second batch's acceptable verdicts were all large changes with more code or tests than needed, or defects (5688). The judges also surfaced unverified defects in SDLC-built changes (5609, 5754, 5444, the one poor verdict).
