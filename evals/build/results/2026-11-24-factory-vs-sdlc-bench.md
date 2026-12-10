# Build: the factory and the SDLC pack on the same 8 issues, 2026-11-24 and 25

- **What:** a first read on 8 coleam00/Archon issues (5544, 5953, 5615, 6058, 6057, 5583, 6065, 6105), each built end to end by both packs from the same issue, started together on one install. A blind judge got the issue text and the two diffs as A and B in random order (seed 20261125) with CI pass or fail, and no PR body, title, branch or commits; it said which to land, or either.
- **Pack:** factory `main` at `b62ec7b`; SDLC pack frozen at a rebuild branch based on Archon `dev` `39ecb6d10`; engine at Archon `dev` `bf9c5c9cc` plus a one-line fix.
- **Models:** each pack's configured models of that day (the factory's builder on Claude Opus). The judge was a fresh Claude agent.
- **Procedure:** factory items were fired as work orders; the SDLC side started its triages when the factory's orders had run. No merges until the read; asks answered as on a normal day, never a land ask.

## Score

Blind read: factory 4 (5544, 5583, 5615, 6105), SDLC pack 2 (6057, 6065), either 2 (5953, 6058). On the maintainer's ruling the factory's five (with 6058) and the SDLC pack's three (with 5953) landed.

On the first 7 pairs (6065 finished later): run time 339 against 629 minutes, review rounds 10 against 21, asks 2 against 6, spend $44 against $47. Factory diffs were 2 to 5 times larger on 5615, 6057, 5583 and 6105; over all 8, +1,697/-277 against +638/-183.

## What it showed

The factory won more pairs in less run time and fewer rounds, but built larger changes. On 5615 the judge found the SDLC change would not land; on 6057 the factory's extras were a risk and it lost. Contamination: a builder that started after the other side's PR existed could find it (5544 did; 5953 saw a bot's cross-link), so a cleaner rerun needs each side hidden from the other. Afterwards both sessions read the bolt-ons as mostly a plan-time problem, and the plan prompt gained "which existing primitive carries this, and what disappears".
