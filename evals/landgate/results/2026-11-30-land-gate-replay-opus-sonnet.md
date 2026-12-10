# Land gate: recorded gates replayed on Opus and Sonnet, 2026-11-30

- **What:** land-gate runs recorded on coleam00/Archon items before 2026-11-30, each replayed from its recorded inputs and item history as it stood when the gate ran, so the replay never saw the answer. Scored against what the operator answered on the gate's ask (land, send-back, drop, hold).
- **Pack:** a bench-only copy of the land-gate prompt as of 2026-11-30 (pack name `bench-judge`); commit not recorded. The run config was the recommended one with only `@judge` changed.
- **Models:** `@judge` on Claude Sonnet and on Claude Opus.
- **Selection:** of 105 recorded gates with an answer, the live recommendation matched the answer on 86. The bench took 18 of the 19 where it did not (or gave none; one was skipped) and a sample of 16 of the 86.

## Score: the recommendation against the answer

| Stratum | Live gate | Sonnet | Opus |
| --- | --- | --- | --- |
| Live agreed with the answer (16) | 16 | 15 | 16 |
| Live disagreed or gave none (18) | 0 | 5 | 7 |

Cost for the whole bench (land gate and the rounds-used-up cases in `../../models/results/2026-11-30-judge-opus-vs-sonnet.md`): Sonnet $19.05, Opus $30.54.

## Score: would it have landed by policy

53 recorded gates carried a land-policy verdict (`would`). Live: would land on 11, all 11 were landed and none was marked costly; asked on 42, which include all 7 that would have been costly to land automatically (dropped or sent back). Replayed: Opus said auto on 9, all clean; Sonnet said auto on 10, one of them a change that was dropped. Cost: Sonnet $11.67, Opus $16.97.

## What it showed

Both models keep agreeing where the live gate already agreed. Where it did not, Opus recovered 7 of 18 and Sonnet 5, and on the policy question only Sonnet proposed landing a change that should not have landed. On 2026-12-01 the land gate moved to its own alias on Opus "before the gate leaves shadow"; that commit does not cite this bench, but its result points the same way. Opus cost about 1.5 times as much.
