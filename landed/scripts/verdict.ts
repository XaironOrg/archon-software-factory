// Turns the check's finding into what the engine and the bindings act on. A fix is its own
// item, `<key>-fix-<n>`, recorded as depending on this one: recording the link writes the
// item, and `order-after-landed` orders each item `fix` lists. Checks still running at the
// commit `runs` chose on the landing branch leave a wait on them, which `landed-after-checks`
// wakes when they settle. An outcome that needs an operator becomes an ask, so it shows in
// attention.
import { emit, input, item, linkItem } from 'archon:script';
import { checksWait } from '../../.shared/checks-wait.ts';
const f = JSON.parse(input('found'));
const parse = (name: string) => { try { return JSON.parse(input(name) || 'null'); } catch { return null; } };
// Where to wait: the commit `runs` chose on the landing branch, never one the agent named.
// The bound on waiting: a check that already waited at that same commit and still reads its
// checks unfinished asks instead of waiting again. Settled checks have no run left, so this
// is a check that could not read them, not CI that is slow. A wait at a later commit is
// progress: the run it waited on was replaced by a newer push, which a new run proves.
const waitAt = String(parse('runs')?.wait_at ?? '');
const earlier = parse('earlier');
const waitedBefore = earlier?.outcome === 'waiting' && (earlier?.waits ?? []).some((wait: { about?: string }) => wait.about === waitAt);
const waited = f.outcome === 'waiting' && !waitedBefore ? checksWait(input('change').trim(), { revision: waitAt }) : { waits: [], why: '' };
const { waits } = waited;
const needs = ['unclear', 'broken_before', 'not_landed'].includes(f.outcome) || (f.outcome === 'waiting' && waits.length === 0);
const order = f.work_order || [f.why, ...(f.failures ?? []).map((x: any) => `${x.check}: ${x.what}`)].filter(Boolean).join('\n');
const fix: { key: string }[] = [];
// The fix lands where this change landed: the branch the engine records on this item.
const land_on = item()?.landing?.branch ?? '';
if ((f.outcome === 'broken_here' || f.outcome === 'fix') && order) {
  const read = item();
  const key = read?.item.key;
  if (!key) throw new Error('landed: the run is on no item, so its fix cannot be linked to one');
  const before = (read?.links ?? []).filter(link => link.kind === 'depends_on' && link.direction === 'incoming' && link.other.key.startsWith(`${key}-fix-`));
  const fixKey = `${key}-fix-${before.length + 1}`;
  linkItem({ kind: 'depends_on', from: fixKey });
  fix.push({ key: fixKey });
}
const failures = (f.failures ?? []).map((x: any) => `- ${x.check}: ${x.what} (${x.whose})`).join('\n');
emit({
  ...f,
  work_order: order,
  fix,
  land_on,
  waits,
  asks: needs ? [{
    question: f.outcome === 'waiting'
      ? `After this change merged, its checks are still not finished: ${f.why} ${waitedBefore ? `The check already waited for them once at ${waitAt}.` : 'There was nothing to wait on.'} Order a fix, or leave it?`
      : `After this change merged, the check reads "${f.outcome}": ${f.why} Order a fix, or leave it?`,
    context: [
      `Branch ${f.facts?.branch || '(unknown)'} at ${f.facts?.landed_at || '(not merged)'}. Checks: ${f.facts?.checks || '(not read)'}.`,
      failures ? `What failed:\n${failures}` : '',
      (f.candidates ?? []).length ? `Changes it may belong to: ${f.candidates.join(', ')}` : '',
      waited.why,
      f.for_next,
    ].filter(Boolean).join('\n\n'),
    recommendation: f.would === 'fix_forward'
      ? { option: 'fix', why: f.why }
      : { option: null, why: `The check would ${f.would}; it has no basis to choose between fixing and leaving it.` },
    artifacts: [],
  }] : [],
});
