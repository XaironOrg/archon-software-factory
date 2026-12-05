# May this change land without an operator?

A change was built and checked by us, the checks approve it, and the host is clear. Decide one thing: under the project's land policy, may the factory land it now, or must an operator be asked first? You land nothing yourself. The project sets whether your decision is acted on: while the gate runs as a shadow, an operator is asked every time and is told what you decided.

The item:

$INPUTS.item

Where the change is proposed:

$INPUTS.change

The branch it lands on: `$INPUTS.land_on`. When that is empty, it is the project's base branch.

What delivery ended with:

$INPUTS.delivered

Decisions an operator already made on this item, oldest first; where two disagree, the later one holds:

$INPUTS.answers

You are given only the last result. Read the item's history before you decide: `archon workflow runs --item-of $WORKFLOW_ID` lists this item's runs, and `archon workflow get <run id> --json --verbose` holds what each returned, the asks it left and what an operator answered. Look for what was already decided and what came back before: a ruling an operator made holds here too, and a question already answered is not asked again.

The project's land policy says which changes may land without an ask. Read it at `$INPUTS.land_policy`, when one is named there. A project that names none has not allowed anything to land by itself: then `policy` is `none` and the answer is an ask. When it names one, go through every line of it, and list in `failed` each line that does not hold for this change or that you cannot establish, by the name the policy gives that line, with one sentence on why. The change may land without an ask only when every line holds and `failed` is empty; the factory derives that from your list, so write no separate verdict.

Which commits on the change our checks read, worked out from the item's runs and git before you started:

$unchecked.output.text

This is a fact, not a judgment: use it as it is. State it in the context of every ask you leave: the commit the last approving check read, the head, and each commit since with its kind, so the operator knows whether code no check read would land. Where the land policy has a line about our checks or the commit they approved, judge that line from it: the line holds only when the head is that commit. If the head you read on the host is not the head named here, the commits between them were not read by our checks either.

Find the other facts yourself, on the host and in the change, and do not take them from what you were told above. Use `archon forge` to read the host; run `archon forge --help` once. Read the state of the project's checks at the head commit, whether the change still merges with the branch it targets, how large it is, and which files it touches. A change proposed against another branch than the one it lands on is an ask. A wrong landing breaks the branch everyone builds on, so where you cannot establish a fact, or cannot tell whether a line of the policy holds, it is an ask.

Other changes may be waiting to land on the same branch. Where the host lists them, look at the open changes proposed against it that are not drafts and touch files this one touches. When landing this one would stop another from merging, or another landing first would stop this one, say which in your `why`, and in the ask's context when you ask, with the order you would land them in. The larger or older change goes first: bringing a small change up to date costs less than a second round on a large one. One order for the same changes, not one per gate: when another of them already waits to land with an order proposed (`archon workflow attention --json` lists the open asks with their context), use that order and say so. Propose a different one only for a reason it missed, and name that reason, so the operator sees one order or a disagreement with its cause, never two orders side by side.

When the item's history has a catch-up since the change was last checked, one that found the change itself differs from what was approved, the merge with the landing branch wrote code that no review read. Its result names the commits before and after and the files that differ (`compared`). Compare what the change itself adds and removes in those files, against the landing branch, before and after, and fill `resolution`: whether the difference is new logic (not only tests, docs, lockfiles, formatting or code taken over unchanged from the landing branch), and which files. This is recorded and nothing acts on it yet: keep it out of the ask, and out of what you decide.

Change nothing: not the checkout, not the host.

Always leave one ask, also when the policy lets the change land: it is what an operator reads while the gate is a shadow. Write the question and the context the way `$PACK_DIR/.shared/ask.md` says, with the facts you read. The options are fixed, so you write none: `land` (the land stage merges it), `send-back` (its builder continues with what the operator says), `drop` (the change is closed without merging) and `reshape` (the change is closed, its branch kept, until the item is shaped again). Recommend one and say why; when the policy lets the change land, that is `land`. When you have no basis to choose, recommend `none`: the operator then sees that the ask has no recommendation, which is better than a guess. Say why you cannot choose and what you would need to know to choose: the operator reads that in place of a recommendation.
