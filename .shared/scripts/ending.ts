// What one run of a delivery stage (stage-build, stage-check, stage-host) ended with, as the
// result the pack's bindings read. It maps the agent's ending to the outcome the bindings
// route on, passes the asks along, and writes the round metrics. It judges nothing. The
// agents end in the outcomes the bindings route on, except a build's `built`, named here
// by the stage that reads the change next. The
// options of an ask are the stage's `returns.options`; no ask written here carries any.
//
// Inputs: `stage`, the workflow's name; `last`, what the stage's agent ended with; `change`,
// where the change is proposed; `returned`, what goes back to the builder when this run
// returns the change (in the build stage: what the builder was given, `null` on a first
// build), to which an ending with an ask adds the ask; `next`, build stage only, the stage that looks at the change after this build;
// `checked`, host stage only, what the last check run on the item ended with; `limit`, the
// `limit` node's round and whether the start this ending needs is used up; `exhausted`,
// check and host stages, what the `exhausted` node judged when the rounds are used up,
// with its `last_round` shadow, passed on as `last_round` and the `sf.last_round_would_narrow` metric.
// A host stage that ends `waiting` leaves a wait on the change's checks at the head the
// forge reports, which the `stage-host-after-checks` binding wakes when they settle.
import { emit, forge, input, recordChange } from 'archon:script';
const parse = (name: string) => { try { return JSON.parse(input(name) || 'null'); } catch { return null; } };
const stage = input('stage').trim();
const last = parse('last') ?? {};
const said = String(last.outcome ?? '');
const change = input('change').trim();
const given = input('returned').trim();
const returned = given === 'null' ? '' : given;
// The change a build proposed, recorded on the item. The engine then reads its merge from
// the forge when a run on the item ends, however it was merged (by the land stage, by hand,
// or with `gh pr merge`). Recording again replaces it.
if (stage === 'stage-build' && change) recordChange(change);
const { round, state } = parse('limit') ?? {};
// The binding this ending would start has no starts left on the item, so it ends in an ask.
const usedUp = state === 'used_up';

// A build names the stage that reads the change next, which the build agent does not know.
const outcome = usedUp ? 'ask'
  : stage === 'stage-build' && said === 'built' ? ({ host: 'built_for_host', land: 'built_for_land' }[input('next').trim()] ?? 'built')
  : said;
// The wait a host stage that ends `waiting` leaves: the pull request's checks at its head.
// Checks settle on a pull request, so the wait names it. Empty when the forge cannot say.
const checksWait = () => {
  try {
    const where = forge('resolve', { remote: change, web: true });
    if (where.kind !== 'resolved' || where.subject?.kind !== 'pr') return [];
    const read = forge('pr.view', { selector: { kind: 'number', ref: { repo: where.repo, number: where.subject.number } } });
    const head = read?.pr.head_revision;
    return head ? [{ event: 'checks', about: head, subject: { kind: 'pr', number: where.subject.number }, within_minutes: 90 }] : [];
  } catch { return []; }
};
const waits = stage === 'stage-host' && outcome === 'waiting' && change ? checksWait() : [];
// An outcome that a binding hands on to the next stage leaves no ask. `waiting` hands on
// only through its wait: with none, an operator is asked.
const handsOn = ['built', 'built_for_host', 'built_for_land', 'approve', 'return', 'replan', 'ready'].includes(outcome) || waits.length > 0;
const summary = String(last.summary || last.stop || '');

// An ask as the engine takes it. One with no recommendation carries the reason in the
// recommendation's place (`option: null`), and the engine shows it there.
const ask = (question: unknown, context: unknown[], option: string, why: unknown) => ({
  question: String(question ?? ''),
  context: context.map(part => String(part ?? '').trim()).filter(Boolean).join('\n\n'),
  recommendation: option
    ? { option, why: String(why ?? '') }
    : { option: null, why: String(why ?? '').trim() || 'the stage gave no reason.' },
  artifacts: [],
});
// The option ids every delivery stage declares. An ask a check, the builder or the host
// wrote has options in its own words, which are kept in the context: one that names one of
// these ids is that route, and any other is something the builder carries out, so it is a
// `send-back`. The engine refuses a recommendation that names no declared option.
const routes = ['send-back', 'replan', 'take-as-is', 'drop', 'reshape'];
const own = (written: any) => {
  const offered = (written.options ?? []).map((o: any) => `- ${String(o.id ?? '')}: ${String(o.does ?? '')}${o.cost ? ` (cost: ${String(o.cost)})` : ''}`);
  const wanted = String(written.recommendation?.option ?? '').trim();
  const why = String(written.recommendation?.why ?? '');
  return ask(
    written.question,
    [
      written.from ? `${written.context ?? ''} (Left by: ${written.from}.)` : written.context,
      offered.length ? `The stage offered these, in its own words; say which in your answer:\n${offered.join('\n')}` : '',
    ],
    routes.includes(wanted) ? wanted : 'send-back',
    wanted && !routes.includes(wanted) ? `The stage recommends "${wanted}". ${why}` : why,
  );
};
// One ask per run. An answer's option decides what starts, and a set whose answers chose
// different options starts nothing (the engine starts an option's binding only when every
// answered ask chose it). So the stage's questions go to the operator as one ask, each
// with its context and recommendation, and one answer picks the route for the change.
const asOne = (all: ReturnType<typeof ask>[]) => {
  if (all.length < 2) return all;
  const options = [...new Set(all.map(a => a.recommendation.option))];
  const agreed = options.length === 1 && options[0] ? options[0] : '';
  return [ask(
    `${stage} left ${all.length} questions. Choose one route for the change, and say in your answer what you decide on each.`,
    all.map((a, i) => [
      `Question ${i + 1}: ${a.question}`,
      a.context,
      `Recommended: ${a.recommendation.option ?? 'none'}. ${a.recommendation.why}`,
    ].filter(Boolean).join('\n\n')),
    agreed,
    agreed
      ? all.map(a => a.recommendation.why).filter(Boolean).join(' ')
      : `the questions recommend different routes (${options.map(o => o ?? 'none').join(', ')}), so the answer has to pick one.`,
  )];
};
// Rounds used up: the question, its context and the recommendation are the `exhausted`
// node's judgment. It names a declared option by schema, or `none`.
const judged = parse('exhausted');
const left = judged?.ask;
const asks = left
  ? [ask(left.question, [`Round ${round}: the rounds this item is allowed without an operator are used up.`, left.context, judged.same_kind],
      left.recommendation?.option === 'none' ? '' : String(left.recommendation?.option ?? ''), left.recommendation?.why)]
  : handsOn ? [] : asOne((last.asks ?? []).map(own));
// An ending that hands nothing on stops the item, so it always tells an operator.
if (!handsOn && asks.length === 0) {
  asks.push(ask(
    'Work on this item stopped. What should happen to the change now?',
    [[`${stage} ended as ${usedUp ? said : outcome} and attached no question.`,
      usedUp ? 'That ending has started its next stage on this item as often as it may without an operator.' : '',
      outcome === 'waiting' ? 'Its checks were still running, and the forge did not give the pull request and head commit to wait on.' : '',
      ...new Set([summary, String(last.stop ?? ''), String(last.for_next ?? '')])].filter(Boolean).join(' ')],
    '',
    'the stage left no question, so no judgment of the options exists.',
  ));
}

// What the builder reads beside the operator's answer when the answer sends the change
// back: the answer carries only the question, the words and the option chosen, so the
// ask's context, recommendation and the options the stage offered in its own words go here.
const asked = asks.length ? [
  '## What this stage asked the operator',
  ...asks.map(a => [`**${a.question}**`, a.context, `Recommended: ${a.recommendation.option ?? 'none'}. ${a.recommendation.why}`].filter(Boolean).join('\n\n')),
  'The operator\'s answer is among the decisions you were given. Carry it out.',
].join('\n\n') : '';
const count = (name: string, unit: string, value: number) => ({ name, unit, subject: change || null, kind: 'count', value });
// Shadow: what the exhausted judgment says one narrowed round would have done. Recorded
// only; the ask above does not carry it, so the operator's answer is not led by it.
const lastRound = judged?.last_round ?? null;
emit({
  outcome,
  change,
  summary,
  for_next: String(last.for_next ?? ''),
  returned: [returned, asked].filter(Boolean).join('\n\n'),
  ...(stage === 'stage-build'
    // What the builder says it did about what it was given; nothing on a first build.
    ? { reply: returned ? input('last') : '' }
    : { noticed: last.noticed ?? parse('checked')?.noticed ?? [], round }),
  // What the host reading declined, for the discoveries drain after a landing.
  ...(stage === 'stage-host' ? { declined: last.declined ?? [] } : {}),
  asks,
  ...(stage === 'stage-host' ? { waits } : {}),
  ...(lastRound ? { last_round: lastRound } : {}),
  metrics: [
    ...(lastRound ? [{ ...count('sf.last_round_would_narrow', 'asks', lastRound.would === 'narrowed-round' ? 1 : 0), subject: `${change}#${stage}-round-${round}` }] : []),
    ...(outcome === 'ready' ? [count('sf.ended_ready', 'runs', 1)] : []),
    // One check round, as records for `archon metrics`: how many rounds the change has had
    // (latest wins per change), and what this round found (one record per round, so the
    // metric's sum is everything found and nothing is counted across runs here).
    ...(stage === 'stage-check' && change ? [
      count('sf.review_rounds', 'rounds', round),
      { ...count('sf.round_findings', 'findings', (last.findings ?? []).length), subject: `${change}#round-${round}` },
      { ...count('sf.round_notes', 'notes', (last.notes ?? []).length), subject: `${change}#round-${round}` },
    ] : []),
  ],
});
