# Triage eval: first baseline on the factory's new host, 2026-12-05

- **What:** the factory's triage judgment on all 28 items, run on the machine that has run the factory since 2026-11-30, with its own accounts and its model config. The first baseline there.
- **Pack:** `dev` at `1de440b`. The triage and judge stages were identical to the live factory's copy that day.
- **Models:** Claude Sonnet (`@judge`), from the factory's own model config.
- **Command:** in a scratch clone of `coleam00/Archon` at that day's `dev`, whose origin is a local mirror, one `archon workflow run judge --workflow-source <pack> --no-worktree --config <factory models> --input-file item=<item>` per item, one at a time. `judge` is the stage `triage` includes; `triage` itself now refuses to start without an item (its ask needs one), and its other node only turns the judgment into an ask. The answer scored is the judgment's `recommend`.
- **Grading:** bucket level, as on 2026-11-13: the maintainer's word maps to build, decide or close, and items closed by the time of the 2026-11-12 snapshot count as close. Triage's own verbs map the same way, with `shape` as decide and `split` as build.
- **Cost and time:** $2.83 for the 28, 3.9M input tokens (about 140k per item). 19 seconds per judgment on average (9 to 31), about 10 minutes in all.

## Score

| Scoring | Agree of 28 | Overridden cases (6) |
| --- | --- | --- |
| Against the key as it stands | 17 | 2 |
| Items delivered since the key counted as close | 20 | 2 |

Exact word matched the maintainer's on 6. The closest MacBook baseline is Sonnet on the verbs prompt on 2026-11-13: 22 of 28, 3 to 4 of the overridden six. The old SDLC pack scored 17.

Disagreements:

| Item | Maintainer | Triage | Note |
| --- | --- | --- | --- |
| 1239 | build | close | Delivered since (closed as completed 2026-11-23); counted as agree in the second row |
| 4935 | build | close | Delivered since (closed as completed 2026-11-25); counted as agree in the second row |
| 5341 | build | close | Delivered on `dev` the same day; issue still open; counted as agree in the second row |
| 1014 | build | shape | Wants a maintainer to settle iteration identity on recorded events first |
| 1450 | recipe | shape | |
| 2206 | park | fold | Folds into the isolation epic a maintainer ruling in the item names |
| 2540 | close | split | |
| 2797 | native | build | |
| 5256 | deprecate | build | Missed before verbs on every model on 2026-11-13; still missed |
| 5343 | fold | shape | Missed on every model before verbs on 2026-11-13; still missed |
| 5408 | build | narrow | narrow counts as decide |

## What it shows

Triage runs on the new host with the factory's models and credentials, and its judgment is cheap and fast: about a tenth of a dollar and 20 seconds an item. The score is below the MacBook's 22, but the two are not the same test. The items were judged against `dev` three weeks later, so three of them are now delivered and triage rightly says close; counting those, it is 20. The rest of the gap is in the direction of `shape`: triage now asks a maintainer to settle design questions on four items where the maintainer decided directly (build, recipe, fold), and it misses the same hard cases as before (5256 deprecate, 5343 fold). The key is ageing: the item texts are frozen, but the code they are judged against is not, and more of the open items will be delivered over time. Judging each item against the commit of its snapshot would make the next comparison cleaner. One run per item.
