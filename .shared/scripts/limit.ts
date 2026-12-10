// Whether the start this run's outcome needs is used up, read from the item, so nothing is
// stored that could disagree with it. `used_up`: the binding that outcome would start has no
// starts left on the item (the binding's `limit` in .pack/pack.yaml, counted by the engine).
// The engine refuses such a start and lists the item as stopped; the stage ends in an ask
// instead, so the operator gets options and an answer can grant one more round.
// Input: `last`, what the stage's agent ended with, which is the outcome the run returns.
import { emit, input, item, runId } from 'archon:script';
const read = item();
const workflow = (read?.runs ?? []).find(run => run.id === runId())?.workflow;
const outcome = String(JSON.parse(input('last') || '{}')?.outcome ?? '');
// Each limit on the item names the bindings it counts for, by the run end that starts
// them. A limit no start has counted under yet is not listed, and has starts left.
const limit = (read?.startLimits ?? []).find(l =>
  l.bindings?.some(b => b.runEnded?.workflowName === workflow && b.runEnded.outcome === outcome));
emit({ state: limit?.left === 0 ? 'used_up' : 'open' });
