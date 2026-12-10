// A host round whose every finding is a stale generated file goes back to its builder to run
// that file's generator, without costing a round and without an ask. The host agent judged
// which script owns each file and named it in the finding's `generator`; this checks that
// name against the repository's own declaration and derives the command, so nothing is
// guessed from failure text and the builder never runs words a finding wrote.
//
// A declaration is a key under `scripts` in a package.json: the repository's root one, or the
// one of the package the finding names. The command runs that script with the package manager
// the repository's lockfile names. Another declaration form is added when a project needs one.
//
// The round ends `regenerate` only when it ended `return`, every finding names a generator,
// and every one is declared. Anything else leaves the round as it was: a real finding beside
// a stale file still returns, and still counts.
//
// Runs in the stage's checkout, at the change's head. Input: `last`, the round as the
// `conflict` node left it. Output: the same round, or one ending `regenerate`.
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join, normalize } from 'node:path';
import { emit, input } from 'archon:script';

type Generator = { script: string; package: string };
type Finding = { what: string; where: string; from: string; evidence: string; evidence_kind: string; generator?: Generator };
type HostRound = { outcome?: string; summary?: string; findings?: Finding[] } & Record<string, unknown>;

const last: HostRound = JSON.parse(input('last') || '{}');

// The package manager the repository's lockfile names, as the command that runs a script.
const lockfiles: [string, string][] = [['bun.lock', 'bun run'], ['bun.lockb', 'bun run'], ['pnpm-lock.yaml', 'pnpm run'], ['yarn.lock', 'yarn run'], ['package-lock.json', 'npm run']];
const runner = lockfiles.find(([file]) => existsSync(file))?.[1] ?? null;

// The command that runs a declared generator, or why it is not declared.
function declared(generator: Generator | undefined): { command: string } | { not: string } {
  const script = generator?.script?.trim() ?? '';
  const pkg = normalize(generator?.package?.trim() || '.');
  if (!script) return { not: 'names no generator' };
  if (isAbsolute(pkg) || pkg.startsWith('..')) return { not: `names a package outside the repository (${pkg})` };
  if (!runner) return { not: 'the repository has no lockfile that names its package manager' };
  let scripts: unknown;
  try {
    scripts = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'))?.scripts;
  } catch {
    return { not: `has no readable ${join(pkg, 'package.json')}` };
  }
  if (!scripts || typeof scripts !== 'object' || !Object.hasOwn(scripts, script)) return { not: `names \`${script}\`, which ${join(pkg, 'package.json')} does not declare under scripts` };
  // The script name goes to a shell as one quoted word.
  const word = `'${script.replaceAll("'", `'\\''`)}'`;
  return { command: pkg === '.' ? `${runner} ${word}` : `(cd '${pkg.replaceAll("'", `'\\''`)}' && ${runner} ${word})` };
}

const findings = last.findings ?? [];
const read = findings.map(finding => ({ finding, ...declared(finding.generator) }));
const runs = read.flatMap(r => ('command' in r ? [r.command] : []));
if (last.outcome !== 'return' || !findings.length || runs.length !== findings.length) {
  // Say why a round that named a generator still counts, so the operator can see it.
  const named = read.filter(r => 'not' in r && r.finding.generator?.script?.trim());
  emit(last.outcome === 'return' && named.length
    ? { ...last, notes: [last.notes, `Not regenerated without a round: ${named.map(r => `${r.finding.where} ${'not' in r ? r.not : ''}`).join('; ')}.`].filter(Boolean).join(' ') }
    : last);
} else {
  const commands = [...new Set(runs)];
  emit({
    ...last,
    outcome: 'regenerate',
    summary: `The only red is generated files that are stale. They go back to the builder to run ${commands.map(c => `\`${c}\``).join(', ')}, which costs no round. ${last.summary ?? ''}`.trim(),
    findings: [{
      what: [
        'Every finding is a generated file that is stale. Run exactly these commands from the root of your checkout, commit what they write, and push:',
        ...commands.map(c => `- \`${c}\``),
        `Change nothing else. When a command fails, or writes files other than ${findings.map(f => f.where).join(', ')}, push nothing and say what it did.`,
      ].join('\n'),
      where: findings.map(f => f.where).join(', '),
      from: [...new Set(findings.map(f => f.from))].join(', '),
      evidence: findings.map(f => f.evidence).join('\n\n'),
      evidence_kind: 'read',
    }],
    regenerated: commands,
  });
}
