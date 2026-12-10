# How complex is this item to get right?

Triage has said this item should be built. You judge one more thing about it: how complex it is to get right, which is how likely it is to come back from its checks, in the steps `$PACK_DIR/.shared/complexity.md` defines. Read that file first. Change nothing.

The item:

$INPUTS.item

What triage concluded about it:

$INPUTS.judgment

Judge from the item and what triage concluded. Do not read the project's code to decide. An item often describes a symptom and the change that would remove it; when the right change depends on a cause the item does not show, the item is not plain, however small the change it suggests.

In `why`, name what makes it that step: the contract it changes, the places that must agree, the areas it crosses. An operator reads your label and that sentence beside every question the factory asks about this item, so write it for them.
