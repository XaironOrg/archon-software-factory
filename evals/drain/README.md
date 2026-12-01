# Drain: would it pick what the maintainers ordered?

The backlog drain chooses which open issues to take now. The measure is against what the
maintainers then did: of the issues open on a date, which would a drain have picked, and which
did they order in the three days after (an item `issue-<number>` whose first order run started
then)?

    bun evals/drain/backtest.ts <YYYY-MM-DD> --repo github.com/<owner>/<name> \
      --checkout <project checkout> --pack <this pack's folder> --out <dir> \
      [--run] [--size 3] [--judge 0] [--config <run config>]

- Without `--run` it reads and writes facts only, and costs nothing: `candidates.json` (the
  issues open on the date that were not ordered before it, each with the judgment made of it
  before the date, from a survey or a drain) and `ordered.json` (what was ordered in the three
  days after). It scores a `result.json` already in `--out`.
- With `--run` it runs the drain once, in shadow, as of the date, on those candidates, in a
  scratch Archon home under `--out`, so nothing is written to the install. It prints the picks
  against the orders, and where the drain had each order: picked, held, needs shaping,
  duplicate, not judged or not named.
- `--judge <n>` lets the drain judge up to n candidates that had no judgment by the date.
  The default 0 judges none: they are listed as not judged and not picked.
- The install's records come from `ARCHON_HOME` (default `~/.archon`). Run it against the
  install that took the orders.

Cost: the ranking is one `@manager` run over the candidates, about $0.50 to $2 on opus for a
backlog of about 200 issues; each judgment with `--judge` adds about $0.35 on `@judge`
(sonnet). A plumbing run on 3 issues with 1 judgment cost $0.59.

What it cannot see:

- The issues as they were. The forge gives their text, comments and state as they are now; the
  agents are told to judge as of the date but can read later comments.
- The code as it was, unless `--checkout` is a checkout at the date
  (`git worktree add <dir> $(git rev-list -1 --before=<date> origin/dev)`).
- Work in flight on the date. The scratch home has no items, so the drain's list of work already
  ordered is empty; issues ordered before the date are left out of the candidates instead.
- Orders a maintainer made outside the install, or on another install.
