// Is the change, after its builder brought it up to date with its landing branch, the same
// change that was approved? Compares the lines the change adds and removes against the
// landing branch, before and after, file by file (`own-diff.ts`). It judges nothing: equal or
// not, and which files differ.
//
// "Before" is the commit the land stage's last run on this item ended on, read from the
// item. Input: `onto`, the landing branch as a ref.
import { emit, input, item, runId } from 'archon:script';
import { ownDiffers } from '../own-diff.ts';

const onto = input('onto').trim();
const read = item();
const mine = (read?.runs ?? []).find(run => run.id === runId())?.pack;
const before = (read?.runs ?? [])
  .filter(run => run.status === 'completed' && run.pack?.key === mine?.key && run.pack?.workflow === 'land' && run.resultCommit)
  .sort((a, b) => (a.completedAt ?? '').localeCompare(b.completedAt ?? ''))
  .at(-1)?.resultCommit ?? '';
const after = Bun.spawnSync(['git', 'rev-parse', 'HEAD']).stdout.toString().trim();

const compared = before ? ownDiffers(before, 'HEAD', onto) : { error: 'no land run with a commit on this item' };
if ('error' in compared) {
  emit({ same: false, before, after, onto, differs: [], why: compared.error });
} else {
  const files = compared.files;
  emit({
    same: files.length === 0 && before !== after,
    before, after, onto,
    differs: files,
    why: before === after ? 'the builder pushed nothing: the head is the one the land stage read'
      : files.length ? `${files.length} file(s) add or remove other lines than before: ${files.slice(0, 8).join(', ')}` : 'the same lines are added and removed',
  });
}
