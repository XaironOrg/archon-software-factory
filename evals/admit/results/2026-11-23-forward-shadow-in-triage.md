# Admit: the shadow judgment inside triage, against what happened, 2026-11-23

- **What:** the admit judgment ran as a shadow node in every triage from 2026-11-16 (pack `8c74310`), recording auto or ask and acting on nothing. On 2026-11-23 an analysis agent compared the judgments made under the policy between 2026-11-16 and 2026-11-21 with what then happened to each item.
- **Pack:** triage with the shadow admit node, `8c74310` onward; the policy was the draft from the backtest (`../policy-archon.md`).
- **Models:** the `@judge` alias of the time (Claude); the exact model per run was not collected for this summary.
- **Label:** as in the backtest: clean if the item went to merge with no operator ruling or ask; otherwise it needed the operator.

## Score

- Judged auto: 17 of 20 were clean.
- Judged ask: 22 of 43 actually needed the operator, about a coin flip.
- Of the 25 items that needed the operator, the shadow had asked on 22.

## Earlier forward look, 2026-11-16

The first shadow run, on the 20 newest open Archon issues with no item behind them ($8.23 in total), had no labels yet: triage said build or narrow on 15, and admit said auto on 3 (5802, 5782, 5761, all small test fixes) and ask on 12 (size m or l on 7, a protected path on 4, something unsettled on 1). It asked on 5788 on the process-signalling line, the kind of item the backtest missed on 5720. The maintainer said they would have let the three autos start.

## What it showed

An auto from this judgment was usually safe to start; an ask was often unneeded. The same analysis found that bindings regenerated on 2026-11-21 had dropped the admit policy, so 54 judgments after that date ran with no policy and are not in the score. Agreed afterwards: build auto intake, off by default, with the admit gate acting on `auto` only.
