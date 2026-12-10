# Rounds

What the check, host, land gate and discoveries agents cost on a real install, read from its own records. Run it for a period before a change and one after, and compare.

```bash
bun evals/rounds/rounds.ts ~/.archon/archon.db 2026-11-25
bun evals/rounds/rounds.ts ~/.archon/archon.db "2026-12-01 00:00" "2026-12-07 18:00"
```

It takes a SQLite database, a start and an optional end, both in UTC. It opens the database read-only, starts no run and calls no model.

It prints:

- **Per agent, as medians:** turns, tool calls, and input, uncached and output tokens. The verdict and the host are split into the item's first round and later ones.
- **Lookups:** tool calls that run `archon workflow runs` or `archon workflow get`. A stage that is given its item's history should need few.
- **Output the schema refused:** nodes that failed on it, nodes tried again, and answers the agent corrected in its session. The last column counts the refusals whose message names `asks`.
- **Early `one-more-round`:** verdicts and host readings that recommend it while rounds are left, with their run ids.

Turns and in-session corrections are recorded for Claude only, so a change of provider between the two periods shows up as a change in both. Compare periods on the same models.
