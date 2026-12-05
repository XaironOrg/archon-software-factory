# Split policy: the pack's default

A project that names no policy of its own is held to its own guidance: the agent guidance file at its root and the documents that file points to.

## Whole unless a piece cannot be part of the same change

One run can plan and deliver a large change, and one change for one outcome is easier to check than several that only make sense together. An item is built whole unless a piece of it cannot be part of the same change, for a reason the item itself shows:

- the pieces are separate outcomes, each worth having on its own, so one change would mix things nobody can judge as one, and one piece stalling would hold back the rest;
- a piece must land and be used before a later piece can be built or judged, such as a measurement that must collect real data first, or a contract that must land before the work built on it;
- a piece waits on a ruling or a signal that the rest does not need;
- the work spans so many parts and surfaces, each with its own acceptance, that no single run could finish it and nobody could read it as one change.

Length, a long acceptance list, a large size, vagueness, and a title that says PRD or epic are not reasons. They are reasons to plan carefully. A piece that could be built in the same change is not a piece.

## What each kind is

Tell the kind by what the item asks for, not by its headings or its title.

- **PRD**: a release with a hypothesis. Whether it is ready is the triage policy's bar, held at triage; split decides only how to cut it. It splits into phases: a phase proves part of the PRD's outcome, usually a thin slice end to end, but it can be most of the thing, or all of it in one go. The verdict, judged on real use over the window after release, is never a piece. The PRD stays open for it either way, so it is never by itself a reason to split.
- **Epic**: one larger outcome, such as a spec. It splits into increments, each leaving the product working.
- **Bundle**: separate tasks with no shared outcome. It is not sliced.
- **Parts**: one outcome, of which some parts must land apart, for a reason above.
- **Whole**: one piece of work. Nothing is cut. A remainder that waits on a ruling is still named, with the ruling.

## How it is cut

- **What starts now depends on the kind.** A PRD: the first usable slice, the one that makes the hypothesis testable and usable, starts now; later phases wait on the signal that slice must show. An epic, or parts: every increment or part starts now, each with `depends_on` naming what must land first. A bundle: every task starts as it is written.
- **A member is one outcome someone can see or use.** A store, a table or a setting is a member of its own only when it gives something usable on its own, such as an endpoint, a page or a command. Otherwise it goes in with the first member that needs it. Never cut by layer or by file.
- **A member is at most what one review can verify.** A bigger outcome splits again, by outcome.
- **"Later" needs a reason.** A member starts later only when it waits on a ruling an operator must make, which leaves an ask, or on a real signal that earlier work must show. Waiting for another member to land is not a reason: that is `depends_on`.

A piece that is already done, or that an open item already owns, is not cut again. An item that already has pieces started is not built whole: those pieces may be in flight, so the split stands and the next one is added to it.
