# Land gate: the live shadow against the answers, 2026-11-30 to 2026-12-02

- **What:** not a replay. The land gate ran on every ready change on the maintainers' second install (the one running the factory on coleam00/Archon for the 0.18.0 release), recording as a shadow whether the land policy would have landed the change or asked. Every land still waited for an operator's answer. The figures were read from the install's records on 2026-12-02 for the release numbers.
- **Pack:** the pack's `dev` of those days; the land policy was set on that install at about 22:00 UTC on 2026-12-01, so the gates before it had no policy.
- **Models:** the land gate's alias on that install at the time (`@judge`, then `@land-gate` from 2026-12-01); the model per gate was not collected for this summary.

## Score

23 land-gate asks. Answers: land 21, send-back 1, reshape 1.

| | n | Shadow would land | Shadow would ask | Asked only because no policy was named |
| --- | --- | --- | --- | --- |
| Before the policy was set | 9 | 1 | 8 | 7 |
| After | 14 | 0 | 14 | 8 |

After the policy was set, the policy lines that made it ask: size and reach 6, protected paths 6, nothing left open 5, checks 3, can be undone 2 (a gate can name several). It still said "no land policy is named" on 8 of the 14 after the policy was set.

## What it showed

The shadow was far more cautious than the operator: it would have landed 1 of 23, where the operator landed 21. With the policy in place it never chose to land. That it still reported a missing policy on 8 gates after the policy was set suggests the policy did not reach every gate binding; this was not checked further here. Land gate spend over the period: $11.65.
