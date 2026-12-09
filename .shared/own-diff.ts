// What a change itself does: the lines a head adds and removes on top of the landing branch,
// file by file, without context lines. A merge of the landing branch moves context and changes
// nothing the change does, so two heads with the same lines are the same change. Catch-up
// compares the head before and after a builder brought it up to date; the land gate compares
// the head an operator ruled on with the head it reads now. It judges nothing.
//
// Runs git in the current directory: the stage's checkout.

const git = (...args: string[]) => {
  const ran = Bun.spawnSync(['git', ...args]);
  return { ok: ran.exitCode === 0, out: ran.stdout.toString(), err: ran.stderr.toString().trim() };
};

// The lines `head` adds and removes on top of `onto`, as sorted `file\t+line` entries.
function ownLines(head: string, onto: string): { lines: string[] } | { error: string } {
  const base = git('merge-base', head, onto);
  if (!base.ok) return { error: `no common commit of ${head} and ${onto}: ${base.err}` };
  const diff = git('diff', '--no-color', '--no-ext-diff', '-U0', base.out.trim(), head);
  if (!diff.ok) return { error: diff.err };
  const lines: string[] = [];
  let file = '';
  for (const line of diff.out.split('\n')) {
    if (line.startsWith('diff --git ')) file = line.slice(11).split(' b/').pop() ?? '';
    else if (line.startsWith('+++ ') || line.startsWith('--- ') || line.startsWith('@@') || line.startsWith('index ')) continue;
    else if (line.startsWith('+') || line.startsWith('-') || line.startsWith('Binary files ')) lines.push(`${file}\t${line}`);
    // Mode changes, renames and new or deleted files are part of the change too.
    else if (/^(old mode|new mode|new file mode|deleted file mode|rename from|rename to) /.test(line)) lines.push(`${file}\t${line}`);
  }
  return { lines: lines.sort() };
}

/**
 * The files whose own lines differ between two heads of a change, each against `onto`.
 * Empty when the change itself is the same at both. `error` when either head cannot be
 * compared: then nothing can be said to be the same.
 */
export function ownDiffers(before: string, after: string, onto: string): { files: string[] } | { error: string } {
  const was = ownLines(before, onto);
  const is = ownLines(after, onto);
  if ('error' in was) return was;
  if ('error' in is) return is;
  const count = (list: string[]) => list.reduce((seen, line) => seen.set(line, (seen.get(line) ?? 0) + 1), new Map<string, number>());
  const a = count(was.lines), b = count(is.lines);
  const differs = [...new Set([...a.keys(), ...b.keys()])].filter(line => a.get(line) !== b.get(line)).map(line => line.split('\t')[0]);
  return { files: [...new Set(differs)] };
}
