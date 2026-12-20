/**
 * FanoutGrid 的纯计算：汇总统计、默认文案、时间与费用格式、提示详情文本与键盘步进。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { FanoutGridLabels, FanoutTask } from "./fan-out-grid.types.js";

export interface FanoutGridSummary {
  total: number;
  done: number;
  running: number;
  retrying: number;
  failed: number;
  queued: number;
  cost: number;
  elapsed: number;
  averageDuration: number | null;
  remainingMs: number | null;
}

const FANOUT_NAV_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];

export interface FanoutTipPlacement {
  left: number;
  top: number;
  side: "above" | "below";
}

export const DEFAULT_FANOUT_GRID_LABELS: FanoutGridLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "Fan-out",
  showOnly: "Show only",
  retryFailed: "Retry failed",
  waitingForWorker: "Waiting for a worker",
  attempts: (count) => `${count} attempts`,
  etaLeft: (duration) => `~${duration} left`,
  elapsedSoFar: (duration) => `${duration} so far`,
  allDone: "all done",
  finished: "finished",
  gridAria: (count) => `${count} tasks – arrow keys move, Enter keeps the details`,
  progressAnnouncement: (done, total, failed) => {
    if (total === 0) return "";
    if (done === total) return `${done} of ${total} done.`;
    if (failed > 0) return `${done} of ${total} done, ${failed} failed.`;
    return `${done} of ${total} done.`;
  },
  statuses: {
    queued: "Queued",
    running: "Running",
    retrying: "Retrying",
    done: "Done",
    failed: "Failed",
  },
  legendStatuses: {
    queued: "queued",
    running: "running",
    retrying: "retrying",
    done: "done",
    failed: "failed",
  },
};

export function mergeFanoutLabels(overrides?: Partial<FanoutGridLabels>): FanoutGridLabels {
  if (!overrides) return DEFAULT_FANOUT_GRID_LABELS;
  return {
    ...DEFAULT_FANOUT_GRID_LABELS,
    ...overrides,
    statuses: { ...DEFAULT_FANOUT_GRID_LABELS.statuses, ...overrides.statuses },
    legendStatuses: { ...DEFAULT_FANOUT_GRID_LABELS.legendStatuses, ...overrides.legendStatuses },
  };
}

export function fanoutDollars(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "$0.00";
  if (amount < 0.001) return "<$0.001";
  if (amount < 0.01) return `$${amount.toFixed(3)}`;
  return `$${amount.toFixed(2)}`;
}

export function fanoutFormatDuration(ms: number): string {
  if (!Number.isFinite(ms)) return "0ms";
  const safe = Math.max(0, ms);
  if (safe < 1000) return `${Math.round(safe)}ms`;
  if (safe < 60_000) return `${(safe / 1000).toFixed(1)}s`;
  const minutes = Math.floor(safe / 60_000);
  const seconds = Math.round((safe % 60_000) / 1000);
  return `${minutes}m ${seconds}s`;
}

export function fanoutFormatEtaSpan(remainingMs: number): string {
  const seconds = Math.max(0, remainingMs) / 1000;
  if (seconds >= 60) {
    return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
  }
  if (seconds >= 10) return `${Math.round(seconds)}s`;
  return `${Math.max(0.1, seconds).toFixed(1)}s`;
}

function fanoutCompletedDuration(task: FanoutTask): number | null {
  if (!Number.isFinite(task.start) || !Number.isFinite(task.end)) return null;
  const span = (task.end ?? 0) - (task.start ?? 0);
  return span >= 0 ? span : null;
}

function fanoutRemainingMs(
  active: number,
  averageDuration: number | null,
  workers: number | undefined,
  running: number,
): number | null {
  const effective =
    workers !== undefined && Number.isFinite(workers) && workers > 0 ? workers : running;
  if (active <= 0 || averageDuration === null || averageDuration <= 0 || effective <= 0) {
    return null;
  }
  return (active / effective) * averageDuration;
}

export function fanoutSummarize(
  tasks: readonly FanoutTask[],
  workers: number | undefined,
  now: number,
): FanoutGridSummary {
  const counts = { done: 0, running: 0, retrying: 0, failed: 0, queued: 0 };
  let cost = 0;
  let durationSum = 0;
  let durationCount = 0;
  for (const task of tasks) {
    counts[task.status] += 1;
    if (Number.isFinite(task.cost)) cost += task.cost ?? 0;
    const duration = fanoutCompletedDuration(task);
    if (duration !== null) {
      durationSum += duration;
      durationCount += 1;
    }
  }
  const averageDuration = durationCount > 0 ? durationSum / durationCount : null;
  const active = counts.queued + counts.running + counts.retrying;
  const remainingMs = fanoutRemainingMs(active, averageDuration, workers, counts.running);
  return {
    ...counts,
    total: tasks.length,
    cost,
    elapsed: Number.isFinite(now) ? Math.max(0, now) : 0,
    averageDuration,
    remainingMs,
  };
}

export function fanoutTimeLabel(
  summary: FanoutGridSummary,
  labels: FanoutGridLabels,
  formatDuration?: (ms: number) => string,
): string {
  if (summary.total === 0) return "";
  if (summary.remainingMs !== null) {
    const span = formatDuration
      ? formatDuration(summary.remainingMs)
      : fanoutFormatEtaSpan(summary.remainingMs);
    return labels.etaLeft(span);
  }
  if (summary.queued + summary.running + summary.retrying > 0) {
    const elapsedText = (formatDuration ?? fanoutFormatDuration)(summary.elapsed);
    return labels.elapsedSoFar(elapsedText);
  }
  return summary.done === summary.total ? labels.allDone : labels.finished;
}

function fanoutTaskDuration(task: FanoutTask, now: number): number | null {
  if (task.status === "queued") return null;
  if (!Number.isFinite(task.start)) return null;
  if (Number.isFinite(task.end)) return Math.max(0, (task.end ?? 0) - (task.start ?? 0));
  if (task.status === "running" || task.status === "retrying") {
    return Math.max(0, now - (task.start ?? 0));
  }
  return null;
}

function workerMeta(task: FanoutTask, labels: FanoutGridLabels): string | null {
  if (task.status === "queued") return labels.waitingForWorker;
  const trimmed = task.worker?.trim();
  return trimmed || null;
}

export function fanoutTaskMeta(
  task: FanoutTask,
  now: number,
  formatCost: (amount: number) => string,
  labels: FanoutGridLabels,
  formatDuration?: (ms: number) => string,
): string {
  const parts: string[] = [];
  const worker = workerMeta(task, labels);
  if (worker) parts.push(worker);
  const duration = fanoutTaskDuration(task, now);
  if (duration !== null) parts.push((formatDuration ?? fanoutFormatDuration)(duration));
  if (typeof task.cost === "number" && Number.isFinite(task.cost))
    parts.push(formatCost(task.cost));
  if (typeof task.attempts === "number" && Number.isFinite(task.attempts) && task.attempts >= 2) {
    parts.push(labels.attempts(task.attempts));
  }
  return parts.join(" · ");
}

export function fanoutProgressStep(tasks: readonly FanoutTask[], done: number): number {
  return tasks.length === 0 ? 0 : Math.floor((done / tasks.length) * 10);
}

export function fanoutNextIndex(
  key: string,
  current: number | null,
  count: number,
  columns: number,
): number | null {
  if (count <= 0) return null;
  if (!FANOUT_NAV_KEYS.includes(key)) return null;
  if (key === "End") return count - 1;
  if (key === "Home" || current === null) return 0;
  const base = Math.min(Math.max(current, 0), count - 1);
  if (key === "ArrowRight") return Math.min(count - 1, base + 1);
  if (key === "ArrowLeft") return Math.max(0, base - 1);
  if (key === "ArrowDown") return Math.min(count - 1, base + Math.max(1, columns));
  return Math.max(0, base - Math.max(1, columns));
}

export function fanoutColumns(grid: HTMLElement | null): number {
  if (!grid) return 45;
  const template = getComputedStyle(grid).gridTemplateColumns;
  if (template && template !== "none") {
    const count = template.trim().split(/\s+/).length;
    if (count > 0) return count;
  }
  return 45;
}

export function fanoutTipPlacement(
  cell: DOMRect,
  panel: DOMRect,
  tipWidth: number,
  tipHeight: number,
): FanoutTipPlacement {
  const margin = 8;
  const centerX = cell.left - panel.left + cell.width / 2;
  const cellTop = cell.top - panel.top;
  const below = panel.height <= 0 || cellTop + cell.height / 2 <= panel.height * 0.6;
  const maxLeft = Math.max(margin, panel.width - tipWidth - margin);
  const left = Math.min(Math.max(margin, centerX - tipWidth / 2), maxLeft);
  const rawTop = below ? cell.bottom - panel.top + margin : cellTop - tipHeight - margin;
  return { left, top: Math.max(margin, rawTop), side: below ? "below" : "above" };
}
