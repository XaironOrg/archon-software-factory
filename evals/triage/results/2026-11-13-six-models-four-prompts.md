# Triage eval: six models on four prompt variants, 2026-11-13

- **What:** the factory's triage stage on all 28 items, four prompt variants, six models each. Scored at bucket level: an answer agrees when it lands in the bucket (build, decide, close) that the maintainer's word maps to (`build` to build; `close`, `recipe`, `fold`, `decline` to close; `deprecate`, `narrow`, `native`, `list-pack`, `park` to decide; `row` to build or decide). Items closed since the decision count as close.
- **Pack:** the triage stage from `8e94cdd` (goal and outcome prompt) to `3afde78` (verbs), both 2026-11-13, run as the installed plugin. The exact commit per variant was not recorded. `policy.md` was passed only to the verbs variant.
- **Models:** Claude Haiku, Sonnet, Opus; Codex gpt-6-luna, gpt-6.1-terra, gpt-6.1-sol.
- **Command:** a runner called `archon workflow run archon-software-factory:triage --model @triage=<model> --input item=<item> [--input policy=<policy>]` in an Archon checkout, once per item and model; a scoring script mapped each answer to a bucket.

## Score (agree of 28)

| Variant | Haiku | Sonnet | Opus | Luna | Terra | Sol |
| --- | --- | --- | --- | --- | --- | --- |
| Explained outcomes | 20 | 20 | 20 | 20 | 21 | 21 |
| Goal and three buckets | 18 | 20 | 20 | 21 | 20 | 20 |
| Reads direction, engineering, architecture | 20 | 21 | 23 | 19 | 22 | 21 |
| Verbs, options and a recommendation | 20 | 22 | 22 | 19 | 20 | 22 |

Old pack on the same bucket scoring: 17. On the verbs variant the maintainer's exact word was the recommendation on 16 to 19 items, and among the options laid out on 21 to 25; the six overridden cases agreed on 3 to 4 (2 to 3 before verbs). Claude cost per 28 items on the verbs variant: Haiku $0.41, Sonnet $3.74, Opus $9.62; Codex runs reported no cost.

## What it showed

Every variant on every model beat the old pack's 17, and the model mattered less than the prompt. Four items were missed by every model before verbs: 2206 (park), 5256 (deprecate), 5343 (fold into 1014) and 1450 (recipe). The verbs variant was ruled the base prompt that day and prompt experiments stopped. The link step (finding related items) was measured once on nine items the same day: five of six models found the 5343 and 1014 pair but chose the other one as the home, which is a product call; so fold now says "these overlap" and asks. Later caveat: items that landed after this run should be scored against close, not build.
