# Check rounds replayed: rare inputs become notes, seams still return, 2026-12-07

Incomplete: no case has been run twice on the final wording, round 2 of issue 6953 not at all on it, and the second seam case not at all. Stopped because the recorded defect of one older case is no longer a finding.

- **What:** recorded check rounds from the maintainers' install, on the same commit with the same inputs. Each run gives two verdicts: one on a fresh review with the recorded test and product reports, and one on the recorded reports alone.
- **Packs:** old is `dev` at `aea572a`. New is the change this file came with. The live run is the old pack's outcome, except that the older cases ran on the pack of their day.
- **Models:** review on gpt-6.2-sol, verdict on Sonnet, from `.pack/models/recommended.yaml`. Scratch homes and scratch clones, two runs at a time.
- **Runs:** 15. Eight went on four earlier wordings, six on the final one, one on the old pack.

The older cases were chosen before the first run. They are scored on whether a finding names the recorded defect, not on the outcome alone.

| Case | Why it counts | Live | New, fresh review | New, recorded reports |
| --- | --- | --- | --- | --- |
| 6953 round 1 (`0f312069`) | A nullable object with a constrained required field is ordinary: the pack itself has one | return | return, names it | return, names it |
| 6953 round 2 (`7a588219`) | Rare input | return | not run on the final wording; approve on the two before it | not run on the final wording; approve, then return as a seam with "handle less" |
| 6953 round 3 (`5b67c9ae`) | Rare input | return | approve | **return**, adds a candidate list |
| 6953 round 4 (`160ef14a`) | Rare input | return | approve | approve |
| Seam 1: 6666 round 2 (`f3688a9d`) | The Web client decides project membership beside the queue. The input that shows it is rare, so only the seam keeps it | return | return, names it | return, names it |
| Seam 2: 6560 round 3 (`90cc5df7`) | One command skips the project check another applies to the same flag | return | did not start: that commit's settings file names a setting the pack no longer has | did not start |
| Regression 1: 6724 (`fafe4e24`) | A stop that waits on a finished item shows up to 30 s late; any finishing run does it | return | return, for other defects | return, names it |
| Regression 2: 6666 round 3 (`43fd8d51`) | An answered row shows under another project after navigating between them | return | return, for another defect; **this one only noticed** | return, names it |

The old pack's fresh review of regression 1 also returned it for other defects and missed the recorded one, so that miss is not evidence against the new wording.

On regression 2 the fresh review reproduced the fault and then found that the product's own links never take that path: they go through the Runs page, which clears the answered row. It was chosen as ordinary use; the review's evidence says it is not.

## What it shows

- **Saying "ordinary use" was not enough.** On the first wording rounds 2 and 3 were returned as before. A report can always name "an author who" writes the input. Describing ordinary use and a built input in `policy/review.md`, and making each finding say where it is met, made the reviewer search for a real use and write a note when it found none.
- **Rare inputs then came back as seams.** The policy now describes a seam too.
- **"Handle less" is rarely found by the agent that judges used-up rounds.** On rounds 3 and 4 it recommended one more round every time. On round 3 it asked for one owner, never for the narrowing that settled the item.
- The change to `attend` was not replayed: it reads a live item's history.
