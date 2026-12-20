import type { SetupGroup } from "./setup-guide.types.js";

export function collectInitialDone(groups: readonly SetupGroup[]): string[] {
  const done: string[] = [];
  for (const g of groups) {
    for (const t of g.tasks) {
      if (t.done) done.push(t.id);
    }
  }
  return done;
}

export function isGroupComplete(group: SetupGroup, doneSet: ReadonlySet<string>): boolean {
  return group.tasks.length > 0 && group.tasks.every((t) => doneSet.has(t.id));
}

export function findFirstOpenGroup(
  groups: readonly SetupGroup[],
  doneSet: ReadonlySet<string>,
): string | null {
  const firstUnfinished = groups.find((g) => !isGroupComplete(g, doneSet));
  return firstUnfinished?.id ?? groups[0]?.id ?? null;
}

export function computeSetupProgress(groups: readonly SetupGroup[], doneSet: ReadonlySet<string>) {
  let total = 0;
  let completed = 0;
  for (const g of groups) {
    for (const t of g.tasks) {
      total += 1;
      if (doneSet.has(t.id)) completed += 1;
    }
  }
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, pct };
}
