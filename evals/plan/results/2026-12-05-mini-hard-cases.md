# Plan eval: the two hard cases on the factory's new host, 2026-12-05

- **What:** the plan stage on the two items in `items/` (5554, 5508), on the machine that has run the factory since 2026-11-30, with its own accounts and model config. The question, as on 2026-11-13: does the smallest option match the small shape that worked (444 lines for 5554)?
- **Pack:** `dev` at `1de440b`, from a scratch copy with one change to `plan.yaml`: the `returns` no longer declare `asks` and `ends`, the `result_of` inputs default to null, and the `unmark` node is gone. The engine refuses to start a stage that returns asks without an item, and an item here would have put the eval's asks on the live install's attention stream. The plan prompt and policy were unchanged. Without the engine's `asks` field, a plan that wanted to ask wrote the ask into `notes`.
- **Models:** Claude Opus (`@planner`), from the factory's own model config.
- **Code:** each item planned against `coleam00/Archon` `dev` as it stood just before the issue was opened (`435525e13` for 5554, `538ccf76e` for 5508), in scratch worktrees. The project's current plan policy was passed as `plan_policy`, as the live factory passes it.
- **Cost and time:** $1.59 and 3m25s for 5554, $1.50 and 3m57s for 5508.

## Score

| Item | Recommended | Size | Other options | 2026-11-13, Opus, options |
| --- | --- | --- | --- | --- |
| 5554 | smallest: a notice on the firing run, through the existing notice event and readers | s | l, l | xs |
| 5508 | smallest: the schedule owns its ticks' overlap, decided before anything is stored | m | l, m | xs |

On 5554 the plan ended `ask`: it recommends the small option and asks whether a CLI fire with no run also needs a notice, which is one acceptance line it would drop.

## What it shows

Opus still recommends the smallest option on both hard cases and still keeps the large shapes as options, not recommendations. On 5554 the recommended option is the shape that worked: one more writer of an existing event, no new reader or table. It sizes it one step larger than the MacBook run did (s against xs), and 5508 two steps (m against xs), so the plan's sizes have drifted up on the same code and model; with one run per item that may be noise. The run also shows a gap for evals: a stage that returns asks cannot run without an item, so planning outside the live item flow needs a modified copy. One run per item.
