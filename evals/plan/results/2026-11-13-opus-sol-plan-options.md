# Plan eval: Opus and Sol, two prompt variants, 2026-11-13

- **What:** the plan stage on the two items in `items/` (5554, 5508) plus the six triage items triage said to build (1014, 1239, 4935, 5341, 5349, 5408), planned from the issue text as first written. The question for 5554 and 5508: does the smallest option the plan lays out match the small shape that worked (444 lines for 5554; the old pack built 2,873)?
- **Pack:** `67d5f3d` (2026-11-13), the plan stage in two variants: `options` (lays out options with a size each and recommends one) and `single` (one plan). An earlier wording, "goal smallest", was tried on a few items first.
- **Models:** Claude Opus, Codex gpt-6.1-sol.
- **Note:** sizes are the plan's own buckets (xs, s, m, l, xl), not lines.

## Score

Size of the option each plan recommended:

| Item | Opus, options | Sol, options | Opus, single | Sol, single |
| --- | --- | --- | --- | --- |
| 5554 | xs | l | s | l |
| 5508 | xs | l | xs | l |
| 1014 | m | l | m | no recommendation |
| 1239 | s | l | m | l |
| 4935 | s | l | s | l |
| 5341 | s | m | s | m |
| 5349 | xs | s | xs | no recommendation |
| 5408 | s | l | m | no recommendation |

Opus cost $0.68 to $2.30 per plan.

## What it showed

Opus recommended a small option on both hard cases, matching the shape that worked on 5554. Sol recommended a large option on most items in both variants and laid out only one option in the single variant. The model mattered far more than the prompt. The options variant was ruled the baseline. The first run also showed a missing output field (Opus wrote a decision it needed into `notes`), which is why `asks` was added. Scoring 5508 against "the small shape that worked" is weaker than 5554: 5508 was dropped, not rebuilt small.
