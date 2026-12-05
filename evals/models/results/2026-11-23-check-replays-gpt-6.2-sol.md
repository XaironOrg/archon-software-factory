# Models: 20 past check rounds replayed on gpt-6.2-sol, 2026-11-23

- **What:** the first run of `bench.sh`. 20 past stage-check rounds from 12 coleam00/Archon pull requests were replayed with `extract.py` on the same commit, inputs and prompts, and compared with what the live checks returned. A fresh agent then judged every replay finding against what happened to the change: fixed later, overruled, caught by the host or the land stage, or never fixed. The pack's models file cites this bench as "Bench 2026-11-24", the day it was judged.
- **Pack:** `97f79df` (2026-11-23) for the bench; the replays ran the stage prompts of the pack copy the install used that day.
- **Models:** live: review and product on Codex gpt-6.1-sol, test check on Claude Sonnet. Replays: review, product and test check on gpt-6.2-sol (`cfg-62`), test check also on gpt-6.1-sol (`cfg-61`). The bundled Codex CLI rejected gpt-6.2-sol, so the replays used a newer local Codex binary (`CODEX_BIN`); Archon issue 6123 upgraded the pin.
- **Command:** `evals/models/bench.sh <out dir> <Archon checkout> <pack dir> <stage-check run id>...` with the 20 run ids.

## Score

| Check | Live returned | Replay returned |
| --- | --- | --- |
| Review (6.1 live, 6.2 replay) | 6 of 20 | 18 of 20 |
| Product (6.1 live, 6.2 replay) | 10 of 20 | 17 of 20 |
| Tests (Sonnet live; 6.1 and 6.2 replays) | 3 of 20 | 6.1: 10 of 20; 6.2: 17 of 20 |

Judged: the 6.2 review found 18 distinct substantive defects that 6.1 missed (7 later fixed downstream at the cost of a round, 11 unfixed at landing), with 3 noise findings in 53, at about the same tokens. The 6.2 test check made 24 substantive findings, 11 noise and about 32 minor. The 6.2 product review cost 2.2 times the tokens for about 3 defects the 6.2 review had not already found.

## What it showed

The reviewer and the test checker moved to gpt-6.2-sol; the product reviewer stayed on 6.1. The judging turned up real defects already on Archon's `dev`, filed as issues 6166 to 6172. One 6.2 finding the bench flagged (PR 6112, a "shared key" collision) was confirmed not real. The host step is not replayable this way, because it reads live pull request state.
