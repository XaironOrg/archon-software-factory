# Choose what to take from the backlog

A factory can build only so much at once. You choose which of this project's open issues it should take now, in what order, and which to hold. This is a choice among issues, not a check of each: an issue can be worth building and still not be the one to take now. Choose what the maintainers would choose if they sat down with the whole list today.

The backlog, with each issue's judgment where one was made (what triage would do with it, its size and why), and the work already ordered:

`$facts.output.facts`

Read it whole. Issues already ordered are left out of it; do not pick them, and treat open work as taken: an issue that repeats it is a duplicate.

What the project wants drained now, and what never: the pack's default at `$PACK_DIR/policy/drain.md`, then the project's own at `$INPUTS.drain_policy`, when one is named there. Where they differ, the project's wins. Read the documents it points to, such as a direction document or open epics.

The date to judge as of, when one is given here: `$INPUTS.as_of`. Then ignore comments, states and changes from after it. When it is empty, judge as of now.

How to choose:

- Pick only issues judged build, narrow or split. An issue not judged yet is not picked this time; leave it out.
- Pick at most $INPUTS.drain_size. Fewer is fine when fewer are worth taking now.
- Order the picks best first. Prefer what the project says it wants now, what unblocks other work, and what someone is meeting today, over what is merely ready. Say for each why now, and why before the rest.
- Read an issue on the forge (`archon forge workitem.view`) or the code when its judgment is not enough to place it. Change nothing.
- Hold the strong candidates you did not pick, each with why it waits. Name what needs a maintainer first, and duplicates.

For each pick, read the project's admit policy at `$INPUTS.admit_policy`, when one is named there. It says which items may start without an operator being asked. A pick is reserved when any line of it does not hold, or you cannot tell. A project that names no admit policy has allowed nothing to start by itself: every pick is then reserved, by "no policy". Reserving a pick does not move it down the list; an operator is asked about it.

This drain runs in the mode `$given.output.mode`. Choose the same way in every mode.

Answers an operator gave on this drain's last list, each with the ask it answers (`order` or `close`), the option chosen and their words:

$given.output.decisions

The lists those asks proposed:

$given.output.pending

When an answer edits a list (`edit`, or words of its own), return that list with the edit applied: the picks in `picks`, the issues to close in `close`. The operator has decided: do not choose again around their edit, and add what they name even past the drain size. When there are no answers, leave `close` empty.
