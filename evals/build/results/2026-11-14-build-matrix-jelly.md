# Build: one plan, many builders, on jelly, 2026-11-13 and 14

- **What:** a matrix of builds on Wirasm/jelly issues, pinned to commit `6b01058`. Each issue was planned once on Opus, then built from that plan by six builders, plus two builds with no plan. The builds were then judged by a blind reviewer that ran the project's checks, wrote its own tests where a build could be wrong in a way its tests miss, and drove a browser for the two page issues. The seven issues with a settled verdict became the review set (`../../review/`).
- **Pack:** the build stage as of 2026-11-13 (alias `@builder`, commits locally, pushes nothing); exact commit not recorded. No project policy.
- **Models:** builders Claude Opus, Sonnet and Haiku; Codex gpt-6.1-sol, gpt-6.1-terra and gpt-6-luna. Planner Claude Opus. No-plan builds on Opus and Sonnet.
- **Issues:** 6, 8, 12, 46, 51, 52, 53, 56, 57, 58; 53 builds of 46, 51, 52, 53, 56, 57 and 58 are kept with verdicts.

## Score

Verdicts on the 53 kept builds (from `../../review/key.json`): approve 29, return 14, undecided 10.

| Builder | approve | return | undecided |
| --- | --- | --- | --- |
| Opus, from plan | 3 | 3 | 1 |
| Opus, no plan | 4 | 1 | 2 |
| Sonnet, from plan | 4 | 2 | 1 |
| Sonnet, no plan | 2 | 2 | 2 |
| Haiku | 5 | 1 | 1 |
| Sol | 3 | 2 | 1 |
| Terra | 4 | 1 | 1 |
| Luna | 4 | 2 | 1 |

Every build passed `cargo test` and clippy.

## What it showed

Green checks never separated good builds from bad. A gap in the plan was copied by most builders: on 56 no planned build held the no-skipped-events invariant, and several lost an event after one trim, a regression; Terra stopped on 56 and was right to. On 51 the two no-plan builds made a smaller one-place fix while the planned builds followed the plan's larger design. On 58 all eight builds made the same one-line change. On 57 one no-plan build's test passed on the unfixed code in 38 of 50 runs. Jelly's own wait and closed-pipe tests were flaky at the base.
