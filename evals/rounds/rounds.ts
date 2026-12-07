// What the factory's judging agents cost per round, and how often what they wrote was refused,
// read from an install's own records. See README.md beside this file.
//
//   bun evals/rounds/rounds.ts <archon.db> <from> [<until>]
//
// Dates are UTC, `YYYY-MM-DD` or `YYYY-MM-DD HH:MM`. It counts runs started at or after <from>
// and before <until>. It opens the database read-only and prints markdown.
import { Database } from 'bun:sqlite';

const [file, from, until = '9999'] = process.argv.slice(2);
if (!file || !/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/.test(from ?? '') || !/^(9999|\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?)$/.test(until))
  throw new Error('Usage: bun evals/rounds/rounds.ts <archon.db> <from> [<until>], dates as YYYY-MM-DD or "YYYY-MM-DD HH:MM", UTC.');
const db = new Database(file, { readonly: true });

type Data = Record<string, any>;
const events = db.query<{ type: string; step: string; data: string }, [string]>(
  `SELECT event_type AS type, step_name AS step, data FROM remote_agent_workflow_events
    WHERE workflow_run_id = ? AND event_type IN ('node_completed', 'node_failed', 'node_retry_scheduled', 'provider_event', 'workflow_completed')
    ORDER BY event_order`);
// An installed pack's workflows are named `<owner>/<pack>:<stage>`; one read from a folder has the bare name.
const runs = db.query<{ id: string; name: string }, [string, string]>(
  'SELECT id, workflow_name AS name FROM remote_agent_workflow_runs WHERE started_at >= ? AND started_at < ? ORDER BY started_at',
).all(from, until).map(run => ({ id: run.id, workflow: run.name.slice(run.name.lastIndexOf(':') + 1) }));

// The agents measured, by stage and node.
const agents = [
  { stage: 'stage-check', node: 'verdict__verdict', label: 'verdict', rounds: true },
  { stage: 'stage-host', node: 'rounds__host', label: 'host', rounds: true },
  { stage: 'stage-check', node: 'exhausted', label: 'rounds used up, check', rounds: false },
  { stage: 'stage-host', node: 'exhausted', label: 'rounds used up, host', rounds: false },
  { stage: 'landgate', node: 'gate', label: 'land gate', rounds: false },
  { stage: 'discoveries', node: 'drain', label: 'discoveries', rounds: false },
];
// The stages whose agents write asks.
const asking = ['plan', 'split', 'link', 'stage-build', 'stage-check', 'stage-host', 'landgate', 'land', 'inspect'];

type Row = { turns: number | null; tools: number; lookups: number; input: number | null; uncached: number | null; output: number | null };
const rows = new Map<string, Row[]>();
const refused = { failed: 0, failedAsks: 0, retried: 0, corrected: 0, correctedAsks: 0 };
const early: string[] = [];
let judged = 0;
let read = 0;

for (const run of runs) {
  if (!asking.includes(run.workflow) && !agents.some(a => a.stage === run.workflow)) continue;
  read++;
  const tools = new Map<string, { calls: number; lookups: number }>();
  const answers = new Set<string>();
  const done = new Map<string, Data>();
  let round: number | null = null;
  for (const row of events.iterate(run.id)) {
    const data: Data = JSON.parse(row.data);
    if (row.type === 'workflow_completed') round = data.terminal_record?.returns?.value?.round ?? null;
    if (row.type === 'node_completed') done.set(row.step, data);
    if (row.type === 'node_failed' && data.failure_kind === 'schema_unmet') {
      refused.failed++;
      if (/\basks\b/.test(String(data.error))) refused.failedAsks++;
    }
    if (row.type === 'node_retry_scheduled' && data.retry_class === 'schema_unmet') refused.retried++;
    if (row.type !== 'provider_event') continue;
    const event: Data = data.event ?? {};
    // Claude reports a tool call; Codex reports each command it runs as a subtask.
    const command = event.type === 'tool_call' ? String(event.rawInput?.command ?? '')
      : event.type === 'subtask' && event.taskType === 'command_execution' && event.status === 'started' ? String(event.description ?? '')
      : null;
    // Claude gives its result through a tool, which answers with what the schema refuses.
    if (event.type === 'tool_call' && event.name === 'StructuredOutput') answers.add(event.toolCallId);
    else if (command !== null) {
      const seen = tools.get(row.step) ?? { calls: 0, lookups: 0 };
      seen.calls++;
      if (/\barchon workflow (runs|get)\b/.test(command)) seen.lookups++;
      tools.set(row.step, seen);
    }
    if (event.type === 'tool_call_update' && event.status === 'failed' && answers.has(event.toolCallId)) {
      refused.corrected++;
      if (/\basks\b/.test(String(event.output))) refused.correctedAsks++;
    }
  }
  for (const agent of agents) {
    const node = agent.stage === run.workflow ? done.get(agent.node) : undefined;
    if (!node) continue;
    const label = !agent.rounds ? agent.label : `${agent.label}, ${round === null ? 'round unknown' : round === 1 ? 'first round' : 'later rounds'}`;
    const tokens = node.tokens;
    const seen = tools.get(agent.node) ?? { calls: 0, lookups: 0 };
    rows.set(label, [...(rows.get(label) ?? []), {
      turns: node.num_turns ?? null, tools: seen.calls, lookups: seen.lookups,
      input: tokens?.input ?? null, uncached: tokens ? tokens.input - (tokens.cacheRead ?? 0) : null, output: tokens?.output ?? null,
    }]);
    // The verdict and the host write asks in rounds that are not used up; `exhausted` writes
    // the ask when they are.
    if (agent.rounds && !done.has('exhausted')) {
      judged++;
      if ((node.structured_output?.asks ?? []).some((ask: Data) => ask.recommendation?.option === 'one-more-round')) early.push(run.id);
    }
  }
}

const median = (values: (number | null)[]) => {
  const known = values.filter(v => v !== null).sort((a, b) => a - b);
  if (!known.length) return '-';
  const middle = known.length >> 1;
  return Math.round(known.length % 2 ? known[middle] : (known[middle - 1] + known[middle]) / 2).toLocaleString('en-US');
};
console.log(`Runs started from ${from}${until === '9999' ? '' : ` until ${until}`} UTC: ${read} of the stages read here.\n`);
console.log('| Agent | Runs | Turns | Tool calls | Input tokens | Of that uncached | Output tokens | Runs that looked up runs | Lookups |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const label of [...rows.keys()].sort()) {
  const of = rows.get(label)!;
  const column = (key: keyof Row) => median(of.map(row => row[key]));
  console.log(`| ${[label, of.length, column('turns'), column('tools'), column('input'), column('uncached'), column('output'),
    of.filter(row => row.lookups > 0).length, of.reduce((sum, row) => sum + row.lookups, 0)].join(' | ')} |`);
}
console.log(`
Medians, except the counts. A lookup is a tool call that runs \`archon workflow runs\` or \`archon workflow get\`.

| Output the schema refused, in all stages read | All | Naming \`asks\` |
|---|---|---|
| The node failed | ${refused.failed} | ${refused.failedAsks} |
| The node was tried again | ${refused.retried} | not recorded |
| The agent corrected it in its session (Claude only) | ${refused.corrected} | ${refused.correctedAsks} |

\`one-more-round\` recommended where the rounds were not used up: ${early.length} of ${judged} verdicts and host readings.${early.map(id => `\n- ${id}`).join('')}`);
