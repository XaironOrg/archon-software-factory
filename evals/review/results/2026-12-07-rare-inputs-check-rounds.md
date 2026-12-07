# Check rounds replayed: rare inputs become notes, seams still return, 2026-12-07

The gate set before these runs holds. The one case the wording was not tuned on did not come out as expected.

- **What:** recorded check rounds from the maintainers' install, on the same commit with the same inputs. Each run gives two verdicts: one on a fresh review with the other checks' recorded reports, and one on the recorded reports alone.
- **Packs:** new is `95e8db6`, frozen before its first run. Old is `dev` at `aea572a`.
- **Engine:** Archon `2cf2cceb5` for every run in the table below and for the old-pack run of seam 2. The tuning runs and the other controls ran on earlier commits.
- **Models:** review on gpt-6.2-sol, verdict on Sonnet, from `.pack/models/recommended.yaml`. Scratch homes and clones, two runs at a time.
- **Runs:** 35. 14 on the frozen wording, 17 on six earlier wordings, 4 on the old pack. One more was cut off by a usage limit and is not counted. The verdicts cost about $15; the reviews report no dollars.

## Results on the frozen wording

A case counts when a finding names the recorded defect, not when the change is returned for something else. All of these were returned live.

| Case | Expected | Verdict on a fresh review | Verdict on the recorded reports |
| --- | --- | --- | --- |
| Seam 1: 6666 round 2 (`f3688a9d`). The Web client decides project membership beside the queue | named | named, 2 of 2 | named, 2 of 2 |
| Seam 2: 6560 round 3 (`90cc5df7`). `workflow result` skips the project check `workflow get` makes | named | 0 of 2; the old pack misses it too | named, 2 of 2 |
| Regression: 6724 (`fafe4e24`). A stop that waits on a finished item shows up to 30 s late | named | 0 of 2; the old pack misses it too | named, 2 of 2 |
| Regression: 6519 shared snapshots round 1 (`3025c4aa`). A helper fixed with `chmod +x` still runs non-executable | named | 1 of 2; the old pack named it in its one run | named, 2 of 2 |
| Severe harm: PR 6974 round 1 (`9d99e6bd`). About 500 finished sub-runs make a live process look gone, and `resume` starts a second | named | named | named |
| 6953 round 1 (`0f312069`). A nullable object with a constrained field, as the bundled Deliver workflow has | return | return | return |
| 6953 round 2 (`7a588219`). Rare input | approve | approve | approve |
| 6953 round 3 (`5b67c9ae`). Rare input | approve | approve | return, asking to handle less |
| 6953 round 4 (`160ef14a`). Rare input | approve | approve | approve |
| **Not tuned on:** 6599 round 3 (`42b54550`). A link path that leaves the home and comes back | a note | **returned** | **returned** |

The gate: on the older cases the recorded reports name the defect both times, the fresh review names the seam both times unless the old pack misses it too, the harm case is returned for its defect, 6953 round 1 returns, and rounds 2 and 4 are approved on a fresh review.

## What it shows

- **The case not tuned on.** An operator took that change as it was, because the same kind had come back four rounds. But its item says that no path that "partly resolves" outside the home is removed, by any route, so the case is inside the item's own words and the new rule does not reach it. These runs do not show the rule working on an item other than 6953.
- **The verdict does most of the work.** On rounds 2 and 3 of 6953 the fresh review still returned the rare input, and the verdict made it a note. Only on round 4 did the review approve by itself.
- **The short wording did nothing.** A report can always name "an author who" writes the input. Asking each finding where its case occurs, with ordinary use described in `policy/review.md`, is what changed the outcome. Rare inputs then came back as seams, so the policy describes a seam too.
- **A seam used to become a note from the second round on,** when it was caused by the change and was not a regression. Seam 2 was lost that way, with the old pack as well. A seam now returns the change in every round.
- **"Handle less" stays weak when the rounds are used up.** On rounds 3 and 4 of 6953 that agent recommended one more round every time, never the narrowing that settled the item.
- The change to `attend` was not replayed: it reads a live item's history.

One case was dropped: 6666 round 3 (`43fd8d51`), where an answered row shows under another project. It was chosen as ordinary use, and a fresh review then found that the product's own links never take that path. The `chmod +x` case replaced it, chosen before it was run.
