// Is the change, after its builder brought it up to date with its landing branch, the same
// change that was approved? Compares the lines the change adds and removes against the
// landing branch, before and after, file by file (`own-diff.ts`). It judges nothing: equal or
// not, and which files differ. A file the change no longer touches at all (`dropped`: the
// merge took the landing branch's version of it) leaves it the same change, so the approval,
// and an operator's ruling to land it, carry over and it goes straight back to the land stage.
//
// "Before" is the commit the land stage's last run on this item ended on, read from the
// item. When that run ended `moved` (the landing branch moved after its combined-tree check,
// and nothing was merged), no builder ran: an unchanged head is the approved change, and
// goes back to the land stage. After `behind`, a builder was to bring the change up to date,
// so an unchanged head means it pushed nothing, and the change goes the long way.
// Input: `onto`, the landing branch as a ref.
import { emit, input, item, runId } from 'archon:script';
import { ownDiffers } from '../own-diff.ts';

const onto = input('onto').trim();
const read = item();
const mine = (read?.runs ?? []).find(run => run.id === runId())?.pack;
const landing = (read?.runs ?? [])
  .filter(run => run.status === 'completed' && run.pack?.key === mine?.key && run.pack?.workflow === 'land' && run.resultCommit)
  .sort((a, b) => (a.completedAt ?? '').localeCompare(b.completedAt ?? ''))
  .at(-1);
const before = landing?.resultCommit ?? '';
const moved = landing?.outcome === 'moved';
const after = Bun.spawnSync(['git', 'rev-parse', 'HEAD']).stdout.toString().trim();

const compared = before ? ownDiffers(before, 'HEAD', onto) : { error: 'no land run with a commit on this item' };
if ('error' in compared) {
  emit({ same: false, before, after, onto, differs: [], dropped: [], why: compared.error });
} else {
  const { files, dropped } = compared;
  const took = dropped.length ? `; it no longer touches ${dropped.slice(0, 8).join(', ')}, which now hold the landing branch's version, so it only shrank there` : '';
  emit({
    same: files.length === 0 && (before !== after || moved),
    before, after, onto,
    differs: files,
    dropped,
    why: before === after ? (moved ? 'the landing branch moved and nothing was pushed: the head is the one the land stage read' : 'the builder pushed nothing: the head is the one the land stage read')
      : files.length ? `${files.length} file(s) add or remove other lines than before: ${files.slice(0, 8).join(', ')}${took}` : `the same lines are added and removed${took}`,
  });
}
