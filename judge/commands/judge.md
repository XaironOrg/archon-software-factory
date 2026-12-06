# Triage one item

Your job is to triage work items for this codebase and decide what should happen to each, the way its maintainers would.

The item:

$INPUTS.item

The triage policy is what this project's maintainers judge items against. Read the pack's default at `$PACK_DIR/policy/triage.md`. Then read the project's own at `$INPUTS.triage_policy`, when one is named there. Where they differ, the project's wins.

Decisions an operator already made on this item, oldest first; where two disagree, the later one holds:

$INPUTS.answers

A decision is part of the item. Where it settles what you would otherwise send to a maintainer, judge the item with it settled, and do not raise the same question again.

The other members of the work order this item is part of (`[]` when it is part of none):

$INPUTS.members

The items its order says must land before it (`[]` when none):

$INPUTS.depends_on

None of these may be in the code yet. Judge the item as if they have landed: an item that needs what one of them adds is not parked or shaped for that reason. Whether it has to wait is decided after you, by the link stage.

When this item is a member of a split, it was already cut to one outcome. Judge it `split` again only when it is more than one review can verify.

You are in a checkout of the project. Change nothing.

Before you judge, find what in the code already decides what this item touches: the function, record or path that owns that decision today, and any others that decide the same thing their own way. Read them. Two things change the judgment:

- Building the item as asked would add one more place that decides something the code already decides, beside the owner or beside several partial ones. Then the item is a symptom. Name the places, and judge whether the owner should be fixed or built first.
- The outcome needs an owner the code does not have: a single record, decision or type that several paths would read. That primitive is a design a maintainer chooses. Judge `shape` with the primitive as the first open question, or `narrow` to a part that does not need it, and name the paths it would replace.

Say what you found in `notes` either way, so planning starts from it.

What can happen to an item:

- **build**: do the work as asked.
- **narrow**: do a smaller part of it, because the rest should not be built.
- **split**: all of it is worth building, but not as one change: an epic, a PRD, a bundle of tasks, or parts that must land apart.
- **recipe**: write no code; show how to get it with what already exists.
- **native**: leave it to what the platform or provider already gives.
- **fold**: it belongs with another item.
- **shape**: worth doing, and it cannot be planned yet: it is too large or leaves too many details open for one engineer to settle alone. It needs shaping with a maintainer first. So does an item where what gets built is a design the maintainers would want to choose themselves and the item does not settle it: a new screen or way of working an operator has to learn, a new command or surface, a vocabulary many places will share. An engineer could pick one; they should not pick alone. An idea a maintainer raised is not closed or answered with a workaround because part of it exists already: say what exists, and shape what is left. List the open questions, each as one a maintainer could answer, the ones that decide the most first.
- **park**: worth doing, and not now. Say what would have to change for it to start.
- **deprecate**: remove or stop maintaining the thing it touches, instead of fixing it.
- **decline**: not this project's job.
- **close**: already done, or nothing to act on.

An item that calls itself a PRD is held to the triage policy's bar for a PRD before anything else. One that misses the bar is `shape`: its open questions name what is missing, and your `why` tells the operator to shape the PRD and order it again. A task list or a spec under a PRD title, with no hypothesis, is an epic or a bundle: judge it as one.

Lay out the two or three that realistically apply and what each would cost. Recommend one, and say in a line why.

Whoever acts next should be able to act on your result without redoing your work.
