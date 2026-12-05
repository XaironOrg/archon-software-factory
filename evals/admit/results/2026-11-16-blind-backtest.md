# Admit: blind backtest on 29 past items, 2026-11-16

- **Source:** `../backtest-2026-11-16.md`, the full write-up. This file is its summary, kept here so the set's baselines sit under `results/`.
- **What:** would an agent, given the draft policy, make the call an operator made: start the item automatically after triage, or ask first?
- **Pack:** `405dd46` (draft policy `policy-archon.md` and `prompt.md`), written up in `e48bb85`, both 2026-11-16.
- **Models:** fresh Claude agents in a session (two blind judges, one labelling agent); model not recorded.
- **Procedure:** 34 items of coleam00/Archon that went through the factory between 2026-11-13 and 16. Two judges each judged half from the item text, the triage conclusion and the policy only. A third agent built each item's label from the records without seeing the judges. 29 items got a label.

## Score

| | judged auto | judged ask |
| --- | --- | --- |
| should have been auto (12) | 9 | 3 |
| should have asked (17) | 4 | 13 |

Agreement 22 of 29. Of 13 items judged auto, 9 were clean.

## What it showed

The four wrong autos: 5720, where the builder killed processes on the operator's machine while testing, which the item text could not show; 5659 and 5738, where a later stage raised a question the item did not settle; 5732, which is arguably auto. The three extra asks came from the size line (5681, 5701) and a changed default (5739). Limits: one run, a policy written the same day by the agent that managed these items, labels by one agent, and three item texts that already held decisions made after work started.
