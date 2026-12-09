// Attend, before its agent: the whole item, read once through the engine. Every step run of
// the item, oldest first, with the outcome it ended with and the result it returned, and every
// answer, ask and ruling recorded on it. The agent reads earlier rounds, what was sent back,
// what the builder replied and each ask's recommendation from the results, and what the
// operator chose from the answers. Observer runs, such as earlier advice, are left out.
// It judges nothing and changes nothing.
import { emit, item, runResult } from 'archon:script';

const read = item();
if (!read) throw new Error('history: this run is on no item');

const runs = read.runs.filter(run => !run.observes).map(run => ({
  run_id: run.id,
  workflow: run.pack?.workflow ?? run.workflow,
  status: run.status,
  outcome: run.outcome,
  started_at: run.startedAt,
  result: run.status === 'completed' && run.hasResult ? resultOf(run.id) : null,
}));

emit({ item: read.item.key, runs, answers: read.answers });

function resultOf(id: string) {
  const read = runResult(id).result;
  return read.kind === 'result' ? read.value : { unread: read.reason };
}
