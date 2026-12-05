// Shadow, since 2026-12-06 (recheck workflow). When the land gate has read a change, which
// commits on its head the check stage never read: the commit the last check run read (and
// the one the last approving check read), the head the gate ran at, the commits between
// the last check and the head on the change's own line, and what each one is. `rewritten`:
// the head no longer contains the commit the last check read, so no commit is listed. It
// judges nothing and changes nothing; it reads the item and git.
//
// Each commit is one of:
//   base-merge  a merge whose merged-in side is on the landing branch;
//   host-fix    written by a build the host round started when it returned the change;
//   other       anything else, with `by` saying which run wrote it, and what started that
//               run, or that no run of the item has it (pushed outside the factory).
//
// Inputs: `onto`, the branch the change lands on; `shadows`, the pack setting: with `off` it
// records nothing and ends `none`.
import { execFileSync } from 'node:child_process';
import { emit, input, item, runId, runResult } from 'archon:script';

const git = (...args: string[]) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const tryGit = (...args: string[]): string | null => { try { return git(...args); } catch { return null; } };
const contains = (commit: string, tip: string) => tryGit('merge-base', '--is-ancestor', commit, tip) !== null;

emit(input('shadows').trim() === 'on'
  ? record()
  : { outcome: 'none', why: 'shadows are off', head: '', rewritten: false, commits: [], metrics: [] });

function record() {
  const read = item();
  if (!read) throw new Error('the recheck shadow runs on an item, and this run has none');
  type Run = (typeof read.runs)[number];
  const own = read.runs.find(run => run.id === runId());
  const ours = (run: Run) => run.pack?.key === own?.pack?.key;
  const byId = new Map(read.runs.map(run => [run.id, run]));
  const gate = own?.cause && 'runId' in own.cause ? byId.get(own.cause.runId) : undefined;
  if (!gate) throw new Error('the recheck shadow was not started by a land gate run that ended');

  // The commit a run's checkout ended on: its result's commit, else the commit its change size was measured at.
  const commitOf = (run: Run) => run.resultCommit ?? run.changeSize?.commit ?? null;
  const gateResult = runResult(gate.id).result;
  const said: any = gateResult.kind === 'result' ? gateResult.value : {};
  const head = commitOf(gate) ?? git('rev-parse', 'HEAD');

  const check = read.runs
    .filter(run => ours(run) && run.pack?.workflow === 'stage-check' && run.status === 'completed' && run.startedAt < gate.startedAt)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .at(-1);
  const checked = check ? commitOf(check) : null;
  // The land policy asks for the commit the checks approved, which can be older than the
  // last check when that check returned the change or asked.
  const approval = read.runs
    .filter(run => ours(run) && run.pack?.workflow === 'stage-check' && run.outcome === 'approve' && run.startedAt < gate.startedAt)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .at(-1);

  // What started a run, as `workflow:outcome`, or `workflow:answer:<option>` for an operator's answer.
  const startedBy = (run: Run): string => {
    const cause = run.cause;
    if (!cause || !('runId' in cause)) return 'by hand';
    const from = byId.get(cause.runId);
    const name = from?.pack?.workflow ?? from?.workflow ?? cause.runId;
    if (cause.kind !== 'asks_settled') return `${name}:${from?.outcome ?? '?'}`;
    const chosen = read.answers.find(a => a.kind === 'ask' && a.runId === cause.runId && a.chosen)?.chosen?.id;
    return `${name}:answer:${chosen ?? 'other'}`;
  };

  // Runs after the check that ended on a commit, oldest first: the first whose commit holds a
  // commit wrote it.
  const writers = read.runs
    .filter(run => ours(run) && check && run.startedAt > check.startedAt && run.startedAt < gate.startedAt && commitOf(run))
    .sort((a, b) => (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt));
  const onto = `origin/${input('onto').trim()}`;

  const kinds = (sha: string, parents: string[]) => {
    const writer = writers.find(run => contains(sha, commitOf(run)!));
    const by = writer ? `${writer.pack?.workflow ?? writer.workflow} after ${startedBy(writer)}` : 'no run of the item';
    const merged = parents.slice(1);
    if (merged.length && merged.every(p => contains(p, onto))) return { kind: 'base-merge', by };
    if (writer?.pack?.workflow === 'stage-build' && startedBy(writer) === 'stage-host:return') return { kind: 'host-fix', by };
    return { kind: 'other', by };
  };

  const rewritten = checked ? !contains(checked, head) : false;
  const commits = checked && checked !== head && !rewritten
    ? (tryGit('rev-list', '--reverse', '--first-parent', '--parents', `${checked}..${head}`) ?? '')
        .split('\n').filter(Boolean).map(line => {
          const [sha, ...parents] = line.split(' ');
          return { sha, subject: tryGit('log', '-1', '--format=%s', sha) ?? '', ...kinds(sha, parents) };
        })
    : [];

  const outcome = !checked ? 'none' : rewritten || commits.length ? 'moved' : 'same';
  const change = String(said.change ?? '') || null;
  return {
    outcome,
    why: outcome === 'none' ? 'no check run on this item recorded the commit it read'
      : outcome === 'same' ? 'the land gate read the commit the last check read'
      : rewritten ? 'the head no longer contains the commit the last check read'
      : `${commits.length} commit(s) since the last check: ${commits.map(c => c.kind).join(', ')}`,
    check: check ? { run: check.id, outcome: check.outcome, commit: checked } : null,
    approved: approval ? { run: approval.id, commit: commitOf(approval) } : null,
    head,
    gate_head: String(said.facts?.head ?? ''),
    rewritten,
    commits,
    gate: {
      run: gate.id,
      outcome: gate.outcome,
      would: said.would ?? null,
      failed: Array.isArray(said.failed) ? said.failed : [],
      asked: Array.isArray(said.asks) ? said.asks.map((a: any) => String(a.question ?? '')) : [],
    },
    metrics: outcome === 'none' ? [] : [
      { name: 'sf.landgate_unchecked_commits', unit: 'commits', subject: change, kind: 'count', value: commits.length },
    ],
    metric_dimensions: outcome === 'none' ? [] : [{ moved: String(outcome === 'moved'), would: String(said.would ?? '') }],
  };
}
