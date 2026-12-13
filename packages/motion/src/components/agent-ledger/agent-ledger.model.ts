import type { LedgerEntry } from "./agent-ledger.types.js";

export function sortLedgerEntries(entries: readonly LedgerEntry[]): LedgerEntry[] {
  // oxlint-disable-next-line unicorn/no-array-sort
  return [...entries].sort((a, b) => b.at - a.at);
}

export function ledgerDependents(entries: readonly LedgerEntry[], id: string): LedgerEntry[] {
  const result: LedgerEntry[] = [];
  const seen = new Set<string>([id]);
  let wave = new Set<string>([id]);
  while (wave.size > 0) {
    const next = new Set<string>();
    for (const entry of entries) {
      if (seen.has(entry.id) || !entry.dependsOn) continue;
      if (entry.dependsOn.some((dep) => wave.has(dep))) {
        seen.add(entry.id);
        next.add(entry.id);
        result.push(entry);
      }
    }
    wave = next;
  }
  return result;
}

export function ledgerUndoClosure(entries: readonly LedgerEntry[], id: string): LedgerEntry[] {
  const entry = entries.find((item) => item.id === id);
  if (!entry || entry.reversible === false) return [];
  const dependents = ledgerDependents(entries, id).filter((item) => item.reversible !== false);
  return [entry, ...dependents];
}

export function ledgerRedoClosure(
  entries: readonly LedgerEntry[],
  id: string,
  undone: ReadonlySet<string>,
): LedgerEntry[] {
  return ledgerUndoClosure(entries, id).filter((item) => undone.has(item.id));
}

export function ledgerDependencyUndone(
  entries: readonly LedgerEntry[],
  entry: LedgerEntry,
  undone: ReadonlySet<string>,
): boolean {
  if (!entry.dependsOn) return false;
  const stack = [...entry.dependsOn];
  const seen = new Set<string>();
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    if (undone.has(id)) return true;
    const parent = entries.find((item) => item.id === id);
    if (parent?.dependsOn) stack.push(...parent.dependsOn);
  }
  return false;
}

export function ledgerRelativeTime(at: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  if (seconds < 5) return "刚刚";
  if (seconds < 60) return seconds + " 秒前";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + " 分钟前";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " 小时前";
  return Math.floor(hours / 24) + " 天前";
}
