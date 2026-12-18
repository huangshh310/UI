import type { ParallelAttempt } from "./parallel-attempts.types.js";

export function clampProgress(attempt: ParallelAttempt): number {
  if (typeof attempt.progress === "number" && Number.isFinite(attempt.progress)) {
    return Math.min(1, Math.max(0, attempt.progress));
  }
  return attempt.status === "done" ? 1 : 0;
}

export function findBestAttemptId(attempts: readonly ParallelAttempt[]): string | null {
  let bestId: string | null = null;
  let bestScore = -Infinity;
  for (const item of attempts) {
    if (item.status !== "done" || typeof item.score !== "number") continue;
    if (item.score > bestScore) {
      bestScore = item.score;
      bestId = item.id;
    }
  }
  return bestId;
}

export function countFinishedAttempts(attempts: readonly ParallelAttempt[]): number {
  let count = 0;
  for (const item of attempts) {
    if (item.status === "done" || item.status === "failed") count += 1;
  }
  return count;
}

export function sumAttemptCost(attempts: readonly ParallelAttempt[]): number | null {
  let total = 0;
  let hasCost = false;
  for (const item of attempts) {
    if (typeof item.cost === "number" && Number.isFinite(item.cost)) {
      total += item.cost;
      hasCost = true;
    }
  }
  return hasCost ? total : null;
}

export function formatDefaultCost(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function resolvePickedAttemptId(
  attempts: readonly ParallelAttempt[],
  controlledPicked: string | null | undefined,
  internalPicked: string | null,
  bestId: string | null,
): string | null {
  const doneIds = new Set(attempts.filter((a) => a.status === "done").map((a) => a.id));
  if (controlledPicked !== undefined) {
    return controlledPicked && doneIds.has(controlledPicked) ? controlledPicked : null;
  }
  if (internalPicked && doneIds.has(internalPicked)) return internalPicked;
  return bestId;
}

export function buildAttemptMeta(
  attempt: ParallelAttempt,
  formatCost: (amount: number) => string,
): string {
  const parts: string[] = [];
  if (attempt.status !== "running" && attempt.took) parts.push(attempt.took);
  if (typeof attempt.cost === "number" && Number.isFinite(attempt.cost)) {
    parts.push(formatCost(attempt.cost));
  }
  return parts.join(" · ");
}
