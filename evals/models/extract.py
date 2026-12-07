#!/usr/bin/env python3
"""Write what one past stage-check round was given and what its checks returned.

Usage: extract.py <archon.db> <stage-check run id> <out dir>
Writes item.md, answers.md, returned_before.md, builder_reply.md, plan.md, sizes.md and
earlier_rounds.md, meta.json (commit, base, change, policies, outcome) and live-<check>.json
for review, tests, product and verdict.
"""
import json, sqlite3, sys, os
db, run, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
con = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
meta, outcome = con.execute("select metadata, completed_outcome from remote_agent_workflow_runs where id=?", (run,)).fetchone()
inputs = json.loads(meta).get("inputs_values") or json.loads(meta).get("inputs") or {}
for name in ("item", "answers", "returned_before", "builder_reply", "plan"):
    value = inputs.get(name) or ""
    open(f"{out}/{name}.md", "w").write(value if isinstance(value, str) else json.dumps(value))
# A round recorded before the stage took its earlier rounds as an input: read them from the
# item, since its last plan, without the asks they left.
rounds = inputs.get("earlier_rounds")
if rounds is None:
    rounds = [{"run_id": r, "completed_at": at, "result": json.loads(d)["terminal_record"]["returns"]["value"], "asks": []} for r, at, d in con.execute("""
      select r.id, r.completed_at, e.data from remote_agent_workflow_runs me
      join remote_agent_workflow_runs r on r.item_id = me.item_id and r.workflow_name = me.workflow_name and r.status = 'completed' and r.started_at < me.started_at
      join remote_agent_workflow_events e on e.workflow_run_id = r.id and e.event_type = 'workflow_completed'
      where me.id = ? and r.started_at > coalesce((select max(p.started_at) from remote_agent_workflow_runs p where p.item_id = me.item_id
        and (p.workflow_name = 'plan' or p.workflow_name like '%:plan') and p.started_at < me.started_at), '') order by r.started_at""", (run,))]
open(f"{out}/earlier_rounds.md", "w").write(rounds if isinstance(rounds, str) else json.dumps(rounds))
open(f"{out}/sizes.md", "w").write("null")
def find(o, want):
    if isinstance(o, dict):
        if want(o): return o
        for v in o.values():
            r = find(v, want)
            if r is not None: return r
    if isinstance(o, list):
        for v in o:
            r = find(v, want)
            if r is not None: return r
    if isinstance(o, str) and o.lstrip()[:1] in "{[":
        try: return find(json.loads(o), want)
        except Exception: return None
    return None
info = {"run": run, "outcome": outcome, "change": inputs.get("change", ""),
        "policies": {k: inputs.get(k, "") for k in ("review_policy", "test_policy", "product_policy")}}
for step, data in con.execute("select step_name, data from remote_agent_workflow_events where workflow_run_id=? and event_type='node_completed'", (run,)):
    d = json.loads(data)
    if step == "base":
        info["base"] = str(d.get("node_output", "")).strip()
    if step == "sizes":
        open(f"{out}/sizes.md", "w").write(str(d.get("node_output") or "null"))
    for check in ("review", "tests", "product", "verdict"):
        if step == f"{check}__{check}":
            got = d.get("node_output")
            if isinstance(got, str):
                try: got = json.loads(got)
                except Exception: pass
            if not isinstance(got, dict): got = find(d, lambda o: "outcome" in o and "summary" in o)
            json.dump(got, open(f"{out}/live-{check}.json", "w"), indent=1)
            if check == "review":
                c = find(d, lambda o: "commit" in o and "tree" in o)
                info["commit"] = c and c["commit"]
json.dump(info, open(f"{out}/meta.json", "w"), indent=1)
print(json.dumps({k: v for k, v in info.items() if k != "policies"}))
