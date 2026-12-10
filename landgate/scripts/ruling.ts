// Land gate, before its agent: does an operator's earlier ruling to land this change still
// cover the change as it is now? It reads the item's answers, its runs and git. It judges
// nothing an agent must judge, and changes nothing.
//
// The ruling is the latest answer to an ask of a landing stage (this gate or the land stage)
// on the item. Only one that chose `land` can be carried out. It covers the change now when:
//   - it was given on the same change (the asking run's result names the same `change`);
//   - the head is the commit the asking run read, or every commit since on the change's own
//     first-parent line is a base-merge (a merge whose merged-in side is on the landing branch)
//     and the lines the change itself adds and removes are the same as at that commit, but for
//     whole files it no longer touches, which now hold the landing branch's version
//     (`own-diff.ts`): the change only shrank toward the landing branch there;
//   - no earlier run of this gate carried it out already. A ruling is carried out once: when
//     the landing it started did not go through and the change comes back again, the operator
//     is asked, so a loop of landings that keep missing reaches a person.
// Anything else, or anything it cannot read, does not cover, and the gate asks.
//
// What it does not establish is left to the gate's agent, which reads the host: that the
// checks are green, that no line of the land policy fails that did not fail when the operator
// ruled (or fails only because of the commits this covers), that no review came in since,
// and that the answer's own words set no condition the change does not meet.
//
// Input: `onto`, the branch the change lands on; `change`, where the change is proposed.
// Output: `covers`, the `ruling` it read (null when no landing ask was answered), the `head`,
// the `commits` since the ruled head, and `text` for the gate's prompt.
import { execFileSync } from 'node:child_process';
import { emit, input, item, runId, runResult } from 'archon:script';
import { ownDiffers } from '../../.shared/own-diff.ts';

const git = (...args: string[]) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const tryGit = (...args: string[]): string | null => { try { return git(...args); } catch { return null; } };
const contains = (commit: string, tip: string) => tryGit('merge-base', '--is-ancestor', commit, tip) !== null;
const short = (sha: string | null) => (sha ?? '').slice(0, 10);
const resultOf = (id: string): Record<string, unknown> | null => {
  try {
    const read = runResult(id);
    return read.result.kind === 'result' && read.result.value && typeof read.result.value === 'object'
      ? read.result.value as Record<string, unknown> : null;
  } catch { return null; }
};

const onto = `origin/${input('onto').trim()}`;
const change = input('change').trim();
const head = git('rev-parse', 'HEAD');
const read = item();
type Run = NonNullable<typeof read>['runs'][number];
type Answer = NonNullable<typeof read>['answers'][number];
type AskAnswer = Extract<Answer, { kind: 'ask' }>;
const runs: readonly Run[] = read?.runs ?? [];
const own = runs.find(run => run.id === runId());
const ours = (run: Run) => run.pack?.key === own?.pack?.key && (!own || run.startedAt < own.startedAt);
const landingRuns = new Map(runs.filter(run => ours(run) && ['landgate', 'land'].includes(run.pack?.workflow ?? '')).map(run => [run.id, run]));
const commitOf = (run: Run) => run.resultCommit ?? run.changeSize?.commit ?? null;

const latest = (read?.answers ?? [])
  .filter((a): a is AskAnswer => a.kind === 'ask' && !a.withdrawn && a.answer !== null && landingRuns.has(a.runId))
  .sort((a, b) => a.at.localeCompare(b.at))
  .at(-1);
const asking = latest ? landingRuns.get(latest.runId)! : null;
const ruling = latest && asking ? {
  ref: latest.ref,
  run: latest.runId,
  stage: asking.pack?.workflow ?? asking.workflow,
  option: latest.chosen?.id ?? 'other',
  text: latest.answer?.text ?? '',
  at: latest.at,
  head: commitOf(asking),
} : null;

const not = (why: string, commits: { sha: string; subject: string; kind: string }[] = []) =>
  ({ covers: false, ruling, head, commits, why });

const judged = (() => {
  if (!ruling) return not('No operator has answered an ask of the land gate or the land stage on this item.');
  if (ruling.option !== 'land') return not(`The latest answer to a landing ask chose \`${ruling.option}\`, not \`land\`.`);
  if (!ruling.head) return not(`The ${ruling.stage} run the operator answered (${ruling.run}) recorded no commit, so what the ruling covered cannot be established.`);
  const ruledChange = String(resultOf(ruling.run)?.change ?? '').trim();
  if (!ruledChange || ruledChange !== change) return not(`The ruling was given on ${ruledChange || 'a change the asking run did not record'}, and this gate reads ${change || 'no change'}.`);
  const carried = runs.find(run => ours(run) && run.pack?.workflow === 'landgate' && run.outcome === 'land'
    && (resultOf(run.id)?.ruled as { ref?: unknown } | undefined)?.ref === ruling.ref);
  if (carried) return not(`Gate run ${carried.id} already carried this ruling out, and the change came back: a ruling is carried out once.`);
  if (ruling.head === head) return { covers: true, ruling, head, commits: [], why: 'The head is the commit the operator ruled on.' };
  if (!contains(ruling.head, head)) return not(`The head no longer contains ${short(ruling.head)}, the commit the operator ruled on: the branch was rewritten.`);
  const commits = (tryGit('rev-list', '--reverse', '--first-parent', '--parents', `${ruling.head}..${head}`) ?? '')
    .split('\n').filter(Boolean).map(line => {
      const [sha, ...parents] = line.split(' ');
      const merged = parents.slice(1);
      return { sha, subject: tryGit('log', '-1', '--format=%s', sha) ?? '', kind: merged.length && merged.every(p => contains(p, onto)) ? 'base-merge' : 'other' };
    });
  if (!commits.length) return not(`No commit between ${short(ruling.head)} and the head could be listed.`);
  const others = commits.filter(c => c.kind !== 'base-merge');
  if (others.length) return not(`${others.length} commit(s) since the ruling are not merges of ${onto}.`, commits);
  const compared = ownDiffers(ruling.head, head, onto);
  if ('error' in compared) return not(`What the change itself does could not be compared: ${compared.error}`, commits);
  if (compared.files.length) return not(`The merges since the ruling changed what the change itself adds and removes in ${compared.files.slice(0, 8).join(', ')}.`, commits);
  const took = compared.dropped.length
    ? `, but for ${compared.dropped.slice(0, 8).join(', ')}, which it no longer touches: the merges took ${onto}'s version there, so the change only shrank and the ruling carries over`
    : '';
  return { covers: true, ruling, head, commits, why: `Every commit since the ruling merges ${onto} in, and the change itself adds and removes the same lines${took}.` };
})();

const text = [
  judged.ruling
    ? `The operator's latest answer to a landing ask on this item: ${judged.ruling.ref}, on ${judged.ruling.stage} run ${judged.ruling.run}, at ${judged.ruling.at}, chose \`${judged.ruling.option}\`${judged.ruling.text ? `: "${judged.ruling.text}"` : ''}. It was given at ${short(judged.ruling.head) || 'no recorded commit'}; the head is ${short(head)}.`
    : '',
  ...judged.commits.map(c => `- ${short(c.sha)} ${c.kind}: ${c.subject}`),
  `${judged.covers ? 'It covers the commits' : 'It does not cover the change as it is'}: ${judged.why}`,
].filter(Boolean).join('\n');

emit({ ...judged, text });
