import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentQueueLabels,
  QueueJob,
  QueueJobKind,
  QueueJobPriority,
  QueueJobStatus,
  QueueRateLimit,
  QueueTotals,
  QueueWorker,
} from "./agent-queue.types.js";

const numberFormat = new Intl.NumberFormat();

export const DEFAULT_AGENT_QUEUE_LABELS: AgentQueueLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "任务队列",
  statusLive: "实时",
  statusPaused: "已暂停",
  statusRateLimited: "触发限流",
  rateLimitCountdown: (label, seconds) => `${label} · ${seconds}s`,
  pauseQueue: "暂停队列",
  resumeQueue: "继续队列",
  pause: "暂停",
  resume: "继续",
  decreaseWorker: "减少一个工作槽",
  increaseWorker: "增加一个工作槽",
  metricWaiting: "等待中",
  metricRunning: "运行中",
  metricThroughput: "吞吐量",
  metricPerMin: "/分钟",
  metricWaitP95: "等待 P95",
  sectionQueued: "排队",
  sectionWorkers: "工作槽",
  queuedEmpty: "当前无排队任务",
  workerIdle: "空闲",
  workerPaused: "已暂停",
  outcomeDone: "已完成",
  outcomeFailed: "失败",
  chartTitle: "队列深度",
  chartAgo: (seconds) => `${seconds}s 前`,
  chartNow: "现在",
  chartSummary: (waiting, peak, avg, bands) =>
    `队列深度：当前等待 ${waiting} 项，峰值 ${peak} 项，均值 ${avg} 项${bands > 0 ? `，包含 ${bands} 段限流窗口` : ""}`,
  kindLlm: "模型调用",
  kindTool: "工具调用",
  kindAgent: "子智能体",
  kindHuman: "人工审核",
  jobStatusQueued: "排队中",
  jobStatusRunning: "运行中",
  jobStatusDone: "已完成",
  jobStatusFailed: "失败",
  priorityHigh: "高",
  priorityNormal: "普通",
  priorityLow: "低",
  srRateLimited: "因限流已暂停",
  srPosition: (pos, total) => `第 ${pos} / ${total} 位`,
  srPriority: (label) => `优先级${label}`,
  srRetryAttempt: (attempt) => `第 ${attempt} 次重试`,
  detailClose: "关闭任务详情",
  detailWaited: "已等待",
  detailRan: "已运行",
  detailWorker: "工作槽",
  detailPriority: "优先级",
  detailAttempts: "尝试次数",
  detailAttemptValue: (attempt, max) => (max ? `第 ${attempt} / ${max} 次` : `第 ${attempt} 次`),
  actionPromote: "移至队首",
  actionCancel: "取消任务",
  announceRateLimited: "已触发服务限流，运行中任务暂停",
  announceRateLimitEnded: "限流已结束，队列恢复执行",
  announceBackpressure: (count) => `排队数已达背压阈值 ${count}`,
  announceFailed: (count) => `有任务执行失败，当前共 ${count} 项失败`,
  announceRequeued: "失败任务已重新入队等待重试",
};

export const queueKindLabel = (kind: QueueJobKind, labels: AgentQueueLabels) =>
  ({
    llm: labels.kindLlm,
    tool: labels.kindTool,
    agent: labels.kindAgent,
    human: labels.kindHuman,
  })[kind];

export const queueStatusLabel = (status: QueueJobStatus, labels: AgentQueueLabels) =>
  ({
    queued: labels.jobStatusQueued,
    running: labels.jobStatusRunning,
    done: labels.jobStatusDone,
    failed: labels.jobStatusFailed,
  })[status];

export const queuePriorityLabel = (priority: QueueJobPriority, labels: AgentQueueLabels) =>
  ({
    high: labels.priorityHigh,
    normal: labels.priorityNormal,
    low: labels.priorityLow,
  })[priority];

export function formatQueueCount(value: number, formatValue?: (value: number) => string): string {
  return formatValue ? formatValue(value) : numberFormat.format(value);
}

const PRIORITY_RANK: Record<QueueJobPriority, number> = { high: 0, normal: 1, low: 2 };

export interface DepthPoint {
  t: number;
  depth: number;
}

export interface QueueSnapshot {
  queued: QueueJob[];
  runningByWorker: Map<string, QueueJob>;
  runningOrdered: QueueJob[];
  navOrder: QueueJob[];
  doneCount: number;
  failedCount: number;
  throughputPerMin: number;
  waitP95Ms: number;
  activeRateLimit: QueueRateLimit | null;
  overBackpressure: boolean;
  depthSeries: DepthPoint[];
  depthPeak: number;
  depthAvg: number;
}

function sortedJobs(items: readonly QueueJob[], compare: (a: QueueJob, b: QueueJob) => number) {
  const out = [...items];
  for (let i = 1; i < out.length; i += 1) {
    const cur = out[i]!;
    let j = i - 1;
    while (j >= 0 && compare(out[j]!, cur) > 0) {
      out[j + 1] = out[j]!;
      j -= 1;
    }
    out[j + 1] = cur;
  }
  return out;
}

export function formatQueueDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  const sec = clamped / 1000;
  if (sec < 10) return `${sec.toFixed(1)}s`;
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function jobWaitMs(job: QueueJob, now: number): number {
  const end = job.startedAt ?? now;
  return Math.max(0, end - job.enqueuedAt);
}

export function jobRunMs(job: QueueJob, now: number): number {
  if (job.startedAt === undefined) return 0;
  const end = job.endedAt ?? now;
  return Math.max(0, end - job.startedAt);
}

export function jobProgress(job: QueueJob, now: number): number {
  if (job.progress !== undefined) return Math.max(0, Math.min(1, job.progress));
  if (job.estimate && job.estimate > 0 && job.startedAt !== undefined) {
    return Math.max(0.04, Math.min(0.96, (now - job.startedAt) / job.estimate));
  }
  return 0.35;
}

function computeWaitP95(jobs: readonly QueueJob[], now: number): number {
  const waits = jobs.map((j) => jobWaitMs(j, now));
  if (waits.length === 0) return 0;
  const sorted = [...waits];
  for (let i = 1; i < sorted.length; i += 1) {
    const cur = sorted[i]!;
    let j = i - 1;
    while (j >= 0 && sorted[j]! > cur) {
      sorted[j + 1] = sorted[j]!;
      j -= 1;
    }
    sorted[j + 1] = cur;
  }
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  return sorted[idx]!;
}

function computeDepthSeries(
  jobs: readonly QueueJob[],
  now: number,
  windowMs: number,
): { series: DepthPoint[]; peak: number; avg: number } {
  const buckets = 36;
  const start = now - windowMs;
  const step = windowMs / buckets;
  const series: DepthPoint[] = [];
  let peak = 0;
  let sum = 0;
  for (let i = 0; i <= buckets; i += 1) {
    const t = start + i * step;
    let depth = 0;
    for (const j of jobs) {
      if (j.enqueuedAt > t) continue;
      const leftQueue = j.startedAt ?? (j.status === "queued" ? Infinity : (j.endedAt ?? t));
      if (leftQueue > t) depth += 1;
    }
    if (depth > peak) peak = depth;
    sum += depth;
    series.push({ t, depth });
  }
  return { series, peak, avg: Math.round((sum / series.length) * 10) / 10 };
}

function assignWorkers(workers: readonly QueueWorker[], running: readonly QueueJob[]) {
  const byWorker = new Map<string, QueueJob>();
  const unassigned: QueueJob[] = [];
  for (const job of running) {
    if (job.worker && !byWorker.has(job.worker)) byWorker.set(job.worker, job);
    else unassigned.push(job);
  }
  for (const w of workers) {
    if (!byWorker.has(w.id) && unassigned.length > 0) byWorker.set(w.id, unassigned.shift()!);
  }
  const ordered: QueueJob[] = [];
  for (const w of workers) {
    const j = byWorker.get(w.id);
    if (j) ordered.push(j);
  }
  return { byWorker, ordered };
}

function partitionQueueJobs(jobs: readonly QueueJob[], now: number, windowMs: number) {
  const queuedRaw: QueueJob[] = [];
  const runningRaw: QueueJob[] = [];
  let recentDone = 0;
  let recentFailed = 0;
  let finishedInWindow = 0;
  const cutoff = now - windowMs;
  for (const job of jobs) {
    if (job.status === "queued") queuedRaw.push(job);
    else if (job.status === "running") runningRaw.push(job);
    else if (job.status === "failed") recentFailed += 1;
    else {
      recentDone += 1;
      if ((job.endedAt ?? now) >= cutoff) finishedInWindow += 1;
    }
  }
  return { queuedRaw, runningRaw, recentDone, recentFailed, finishedInWindow };
}

export function buildQueueSnapshot(
  jobs: readonly QueueJob[],
  workers: readonly QueueWorker[],
  now: number,
  windowMs: number,
  rateLimits?: readonly QueueRateLimit[],
  totals?: QueueTotals,
  backpressure?: number,
): QueueSnapshot {
  const { queuedRaw, runningRaw, recentDone, recentFailed, finishedInWindow } = partitionQueueJobs(
    jobs,
    now,
    windowMs,
  );
  const queued = sortedJobs(queuedRaw, (a, b) => {
    const pDiff = PRIORITY_RANK[a.priority ?? "normal"] - PRIORITY_RANK[b.priority ?? "normal"];
    return pDiff !== 0 ? pDiff : a.enqueuedAt - b.enqueuedAt;
  });
  const { byWorker, ordered } = assignWorkers(workers, runningRaw);
  const activeRateLimit = rateLimits?.find((r) => now >= r.from && now < r.until) ?? null;
  const { series, peak, avg } = computeDepthSeries(jobs, now, windowMs);
  const throughputPerMin = Math.round((finishedInWindow / Math.max(1000, windowMs)) * 60000);

  return {
    queued,
    runningByWorker: byWorker,
    runningOrdered: ordered,
    navOrder: [...ordered, ...queued],
    doneCount: totals?.done ?? recentDone,
    failedCount: totals?.failed ?? recentFailed,
    throughputPerMin,
    waitP95Ms: computeWaitP95(jobs, now),
    activeRateLimit,
    overBackpressure: backpressure !== undefined && queued.length >= backpressure,
    depthSeries: series,
    depthPeak: peak,
    depthAvg: avg,
  };
}
