// The wait a stage leaves when it ends `waiting` on a change's checks: the checks at one
// commit of the change's pull request, which a `checks.settled` wake binding of the pack
// meets when they have all finished. The host round and catch-up wait at the pull request's
// head; the check after a merge waits at the commit it merged as. Settled checks are read
// through a pull request, so the wait names it as its subject.
//
// Empty when the forge cannot name the pull request and that commit: the stage then asks an
// operator instead of waiting on nothing.
import { forge } from 'archon:script';

// Past this, the open wait is listed as `overdue_wait` for an operator. It stays open: a late
// settle still meets it.
const WITHIN_MINUTES = 90;

export function checksWait(change: string, at: 'head' | 'merge') {
  if (!change) return [];
  try {
    const where = forge('resolve', { remote: change, web: true });
    if (where.kind !== 'resolved' || where.subject?.kind !== 'pr') return [];
    const number = where.subject.number;
    const read = forge('pr.view', { selector: { kind: 'number', ref: { repo: where.repo, number } } });
    const about = at === 'head' ? read?.pr.head_revision : read?.merge_commit;
    return about ? [{ event: 'checks', about, subject: { kind: 'pr' as const, number }, within_minutes: WITHIN_MINUTES }] : [];
  } catch {
    return [];
  }
}
