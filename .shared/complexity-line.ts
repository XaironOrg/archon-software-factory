// The item's complexity, as triage judged it (the `complexity` stage), in one line for an
// ask's context and the summary attention shows, so the operator sees the risk beside the
// question. It routes nothing. Empty when no judgment was recorded: an item split or built
// by hand before triage has none.
import { item, runResult } from 'archon:script';

export function complexityLine(): string {
  const judged = (item()?.runs ?? [])
    .filter(run => (run.pack?.workflow ?? run.workflow) === 'complexity' && run.status === 'completed' && run.hasResult)
    .sort((a, b) => (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt))
    .at(-1);
  if (!judged) return '';
  const read = runResult(judged.id).result;
  const value = read.kind === 'result' ? (read.value as { step?: unknown; why?: unknown } | null) : null;
  const step = String(value?.step ?? '').trim();
  return step ? `Complexity at triage: ${step}. ${String(value?.why ?? '').trim()}`.trim() : '';
}

/** Each ask with the complexity line first in its context; the asks as they are when there is none. */
export function withComplexity<A extends { context: string }>(asks: A[], line: string): A[] {
  return line ? asks.map(ask => ({ ...ask, context: `${line}\n\n${ask.context}` })) : asks;
}
