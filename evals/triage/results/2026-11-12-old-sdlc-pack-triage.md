# Triage eval: the old SDLC pack's triage, 2026-11-12

- **What:** the baseline the factory's triage is measured against. The 28 items run read-only through the bundled SDLC pack's `archon-triage` (publish off), graded against the maintainer's 2026-11-09 decisions. This is the "old pack" score in `../README.md` and the `old_pack` field of `key.json`.
- **Pack:** the bundled SDLC pack on `coleam00/Archon` `dev` at `b6f14b1c0`. Not this pack.
- **Models:** the SDLC pack's configured triage model; not recorded in the result.
- **Grading:** one agent graded each verdict agree, partly or disagree by hand. The 7 issues closed between the decision and the run were scored against "already delivered".

## Score

| Grade | All 28 | Maintainer followed the recommendation he was given (22) | Maintainer overrode it (6) |
| --- | --- | --- | --- |
| agree | 17 | 16 | 1 |
| partly | 8 | 4 | 4 |
| disagree | 3 | 2 | 1 |

About 600k input tokens and 94 seconds per item (0.40M to 0.93M input tokens, 63 to 140 seconds). Scored later with the bucket mapping used for the factory's triage (build, decide, close), the same answers also come to 17 of 28.

## What it showed

The old triage agreed with recommendation-shaped decisions (16 of 22) and almost never with the six where the maintainer overrode his recommendation (1 of 6). Its misses had a pattern: it asked "is this delivered?" rather than "should this exist, and does an existing seam already give it?" (5256, 1281, 1450, 2797, 5424); it sent owner-level product questions to planning; its BLOCKED verdict meant four different things; duplicate search was keyword-only (5343 against 1014). All 8 closures of delivered work were correct. These findings shaped the factory's triage prompt.
