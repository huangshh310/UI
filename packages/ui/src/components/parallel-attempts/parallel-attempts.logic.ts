/**
 * ParallelAttempts 的派生计算与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { ParallelAttemptsItem, ParallelAttemptsLabels } from "./parallel-attempts.types.js";

const scoreSuffix = (score?: number) => (typeof score === "number" ? `，得分 ${score}` : "");

export const DEFAULT_PARALLEL_ATTEMPTS_LABELS: ParallelAttemptsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无并行尝试记录",
  title: (count) => `Best of ${count}`,
  finished: "已完成",
  best: "最优",
  failed: "失败",
  running: "执行中…",
  picked: "已采用",
  pick: "使用此方案",
  pickedAria: (name, score) => `已采用 ${name}${scoreSuffix(score)}`,
  pickAria: (name, score) => `使用 ${name}${scoreSuffix(score)}`,
};

export function clampProgress(attempt: ParallelAttemptsItem): number {
  if (typeof attempt.progress === "number" && Number.isFinite(attempt.progress)) {
    return Math.min(1, Math.max(0, attempt.progress));
  }
  return attempt.status === "done" ? 1 : 0;
}

export function findBestAttemptId(attempts: readonly ParallelAttemptsItem[]): string | null {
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

export function countFinishedAttempts(attempts: readonly ParallelAttemptsItem[]): number {
  let count = 0;
  for (const item of attempts) {
    if (item.status === "done" || item.status === "failed") count += 1;
  }
  return count;
}

export function sumAttemptCost(attempts: readonly ParallelAttemptsItem[]): number | null {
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
  attempts: readonly ParallelAttemptsItem[],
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
  attempt: ParallelAttemptsItem,
  formatCost: (amount: number) => string,
): string {
  const parts: string[] = [];
  if (attempt.status !== "running" && attempt.took) parts.push(attempt.took);
  if (typeof attempt.cost === "number" && Number.isFinite(attempt.cost)) {
    parts.push(formatCost(attempt.cost));
  }
  return parts.join(" · ");
}
