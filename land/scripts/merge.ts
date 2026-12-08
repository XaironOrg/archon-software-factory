// Land on a host, after the agent decided to merge: merge the change only onto the landing
// branch the combined tree was checked on. The agent's turns between the check and its
// decision are a window in which the landing branch can move; this re-reads it right before
// the merge, so a branch that moved is checked again instead of merged onto unchecked.
//
// GitHub pins a merge to the change's head but cannot pin it to the base, so the seconds
// between this read and the merge call stay open. The landed commit's first parent says
// whether the merge went onto the checked base: `onto_checked` records it.
//
// Inputs: `change`, where the change is proposed; `combined`, the combined node's result;
// `decided`, the land agent's result, with the merge `method`.
// Outcomes: `landed` (with the landed commit); `moved`, the landing branch moved past the
// checked base and nothing was merged; `stop`, the forge refused or could not confirm the
// merge, with what it said.
import { execFileSync } from 'node:child_process';
import { emit, forge, ForgeError, HostCommandError, input } from 'archon:script';

const parse = (name: string) => { try { return JSON.parse(input(name) || 'null'); } catch { return null; } };
const change = input('change').trim();
const combined = parse('combined') ?? {};
const decided = parse('decided') ?? {};
const method = decided.method === 'merge' ? 'merge' : 'squash';
const head = String(combined.head ?? '');
const onto = String(combined.onto ?? '');
if (!change || !head || !onto) throw new Error('merge: the change, its checked head and its landing branch are all needed');

emit(land());

function land() {
  // Only a checked tree pins the base: with no combined-tree command there is nothing to pin.
  const checked = combined.result === 'passed';
  if (checked) {
    const line = execFileSync('git', ['ls-remote', 'origin', `refs/heads/${onto}`], { encoding: 'utf8' }).trim();
    const now = line.split(/\s+/)[0] ?? '';
    if (now !== combined.base)
      return { outcome: 'moved', onto, base: combined.base, now, head, landed: '', onto_checked: false,
        said: `The landing branch ${onto} moved from ${combined.base} to ${now || '(unread)'} after the combined tree was checked. Nothing was merged; it goes the short way back through catch-up, and the land stage checks the tree on the new base.` };
  }
  const where = forge('resolve', { remote: change, web: true });
  if (where.kind !== 'resolved' || where.subject?.kind !== 'pr') throw new Error(`merge: ${change} names no pull request on the forge`);
  const ref = { repo: where.repo, number: where.subject.number };
  try {
    const merged = forge('pr.merge', { ref, method, conditions: { head } });
    const landed = merged?.landed?.commit ?? '';
    const parent = merged?.landed?.parents?.[0] ?? null;
    return { outcome: 'landed', onto, base: combined.base ?? '', now: parent ?? '', head, landed, onto_checked: checked && parent === combined.base,
      said: checked && parent !== null && parent !== combined.base
        ? `Merged as ${landed}, but onto ${parent}, not the checked base ${combined.base}: the landing branch moved in the moment between the last read and the merge. The check after the merge reads the branch.`
        : `Merged as ${landed}${checked ? ` onto the checked base ${combined.base}` : ''}.` };
  } catch (error) {
    // Never retried: past an unknown outcome the change may be merged, and an operator decides.
    const what = error instanceof ForgeError ? `${error.mutation?.outcome ?? error.kind}: ${error.message}`
      : error instanceof HostCommandError ? `no answer from the host, so it may be merged: ${error.message}` : null;
    if (what === null) throw error;
    return { outcome: 'stop', onto, base: combined.base ?? '', now: '', head, landed: '', onto_checked: false,
      said: `The forge did not confirm a merge (${what})` };
  }
}
