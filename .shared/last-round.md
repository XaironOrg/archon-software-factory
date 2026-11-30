# Would one narrowed round have settled it without asking?

A shadow judgment, recorded since 2026-11-30. Nothing acts on it: the ask is raised as before, and what you say here is not shown in it. It is compared later with what the operator answered and with what the round after the answer changed, to learn whether the stage could send the change back once more by itself instead of asking.

Answer it in `last_round`, after you have read every round and decided your ask.

**`narrowed-round`** when all of these hold:

- what is left is one finding, or a few, and each is settled by a change of a few lines that you can name: often removing something an earlier round added;
- the fix follows from the finding's own words: the builder needs no decision to make it;
- nothing left is a decision: no check left an ask, no two checks disagree on what the item requires, and the builder refused no finding;
- no operator has already answered a rounds-used-up ask on this item since it was last planned. A narrowed round is taken once.

A finding of the same kind as an earlier round's does not rule it out, when the small fix closes the kind, for example by removing the guard or the case that keeps producing it.

**`ask`** otherwise: what is left needs a different design or a wider change, the fixes would add more than they remove, or an operator's choice is open.

`narrowed_to` is what the builder would be given with `narrowed-round`: every finding that is left, each with the fix you would ask for, and that nothing else in the change is touched. It carries every finding; leaving one out is a decision for the operator, so that is `ask`. Empty with `ask`.

`lines` is how many lines you expect that fix to add and remove, together; 0 with `ask`. It is compared with what the next round really changed.

`why` says in one or two sentences what decided it.
