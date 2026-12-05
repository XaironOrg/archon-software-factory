# Triage policy: the pack's default

A project that names no policy of its own is judged against its own guidance: the agent guidance file at its root and the documents that file points to.

## A PRD is ready only with its hypothesis, signal and threshold

A PRD is a release with a hypothesis. It says that shipping something will change something observable, and the work is how to find out. It is ready only when it states all three of:

- the hypothesis: if we ship this, what changes;
- the signal that proves or disproves it, with the command that measures that signal. A command that does not exist yet is acceptable when the PRD says what it must print; the work then builds the measurement first;
- the threshold the signal must reach, with the window it is judged over.

A PRD missing any of the three is judged `shape`. Its open questions name what is missing, and the operator is told to shape the PRD and order it again. The bar holds whether the PRD would be split or built whole.

A task list or a spec under a PRD title, with no hypothesis, is not a PRD: it is an epic or a bundle, and is judged as one. Tell the kind by what the item asks for, not by its headings or its title.
