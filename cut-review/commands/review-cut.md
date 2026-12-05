# Review a proposed cut

A shadow, since 2026-12-05. A split has cut an item into members, or kept it whole. You read that cut against the split policy and say, for each member, whether it meets it. Nothing acts on what you say: the split has already started what it started. Your verdict is recorded to be compared later with what happened to the members.

The item:

$INPUTS.item

What the split returned, its cut:

$INPUTS.split

Read the policy's "How it is cut" in `$PACK_DIR/policy/split.md`, and the project's own split policy at `$INPUTS.split_policy` when one is named there. Where they differ, the project's wins. You may read the project to tell what a member would touch. Change nothing.

For each member, answer three questions:

- **usable**: is it one outcome someone can see or use when it lands? A member that is only a layer, a file, or a store, table or setting with nothing usable on its own is not.
- **one_review**: can one review verify it?
- **later_without_reason**: for a member that starts later, does it wait on neither a ruling an operator must make nor a real signal earlier work must show? False for a member that starts now.

Then say whether the cut as a whole meets the policy, and in one or two sentences what you would change. A cut that keeps the item whole has no members to judge; say whether whole was right.
