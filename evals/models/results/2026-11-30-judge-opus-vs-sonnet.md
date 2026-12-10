# Models: `@judge` on Opus against Sonnet, from recorded decisions, 2026-11-30

- **What:** recorded `@judge` decisions on coleam00/Archon items replayed on two models, each from its recorded inputs and the item's history as it stood when the decision ran, and scored against the operator's answer. Two kinds: the land gate (written up in `../../landgate/results/2026-11-30-land-gate-replay-opus-sonnet.md`) and the recommendation when a change's review rounds are used up.
- **Pack:** a bench-only pack (`bench-judge`) holding copies of the land-gate and rounds-used-up prompts as of 2026-11-30; commit not recorded. Two run configs, identical except for `@judge`.
- **Models:** Claude Sonnet and Claude Opus.
- **Scoring:** exact (the replay recommends the option the operator chose) and loose (for rounds used up, "one more round" and "send back" count as the same choice).

## Score: rounds used up, 63 recorded asks

Answers were one more round 26, take as is 24, replan 6, send back 5, reshape 2.

| | Exact | Loose |
| --- | --- | --- |
| Live recommendation | 44 | not computed |
| Sonnet | 42 of 63 | 44 of 63 |
| Opus | 32 of 63 | 36 of 63 |

Land gate, 34 sampled asks: Sonnet 20, Opus 23 matched the answer (details in the land gate file).

Cost of both kinds together: Sonnet $19.05, Opus $30.54.

## What it showed

The two kinds pull opposite ways. On rounds used up Sonnet came close to the live recommendation (42 exact and 44 loose, against 44 exact live) and Opus did worse. On the land gate Opus did better, and only Sonnet proposed auto-landing a change that was later dropped. The recommended models file afterwards kept `@judge` on Sonnet and moved the land gate to its own alias on Opus (2026-12-01); that commit does not cite this bench. One replay per case and model.
