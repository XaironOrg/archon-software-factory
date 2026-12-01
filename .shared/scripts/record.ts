// The land stage's merge, recorded on the item. The engine records a merge and the landing
// branch when a run merges through the forge's `pr.merge`; the land agent is told to, but it
// can merge another way (it used `gh pr merge` on 2026-11-30, and the item stopped with no
// merge on record). This asks the forge to merge the pull request pinned to its head. The
// forge refuses an already merged one, and the refusal carries the earlier merge, which the
// host records the same way. It never merges an unmerged pull request: an agent that said
// `landed` without merging fails this step instead.
//
// A script, not a bash node: it needs no jq (Git for Windows has none), and `archon:script`
// reaches the forge through the engine that runs the stage, not whatever `archon` is first
// on PATH. A forge error fails the step with the forge's own words.
//
// Input: `change`, the change the stage landed, a pull request URL.
import { emit, forge, ForgeError, input } from 'archon:script';

const change = input('change').trim();
const pr = /^https:\/\/([^/]+)\/([^/]+\/[^/]+)\/pull\/(\d+)$/.exec(change);
if (!pr) {
  emit({ recorded: false, said: `The change is not a pull request (${change}); there is no merge to record.` });
} else {
  const ref = { repo: { host: pr[1], path: pr[2] }, number: Number(pr[3]) };
  const state = forge('pr.merge-state', { ref });
  if (!state.merge_commit) {
    throw new Error(`The land stage said landed, but ${change} has no merge commit. Nothing was merged or recorded.`);
  }
  let said: string;
  try {
    forge('pr.merge', { ref, method: 'squash', conditions: { head: state.head_revision } });
    said = `Merged ${change} and recorded it on the item.`;
  } catch (error) {
    // The expected answer: the forge refuses to merge it again, and the host records the
    // earlier merge from the refusal. Any other failure is the forge's to explain.
    const refusedAsMerged =
      error instanceof ForgeError &&
      error.mutation?.outcome === 'refused' &&
      (error.mutation.observed as { state?: string } | undefined)?.state === 'merged';
    if (!refusedAsMerged) throw error;
    said = `Recorded the merge of ${change} (${state.merge_commit.slice(0, 12)}) on the item.`;
  }
  emit({ recorded: true, said });
}
