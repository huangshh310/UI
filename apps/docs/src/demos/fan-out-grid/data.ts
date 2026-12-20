import type { FanoutGridData, FanoutTask, FanoutTaskStatus } from "@matt-ui/ui";

export const FANOUT_TOTAL = 240;
export const FANOUT_WORKERS = 16;
export const FANOUT_INITIAL_ELAPSED = 900;
export const FANOUT_RESTART_AT = 14500;

const WAVE_MS = 760;
const PREFIXES = [
  "northwind",
  "maplewind",
  "cedarstack",
  "atlasworks",
  "quartzworks",
  "lumenwind",
  "pixelwind",
  "nimbuswind",
  "summitware",
  "bluewind",
  "cobaltworks",
  "harborlight",
  "ironwood",
  "juniperly",
  "kestrelpath",
  "lakeshore",
  "mistralio",
  "oakline",
  "pinecrest",
  "quarryhill",
  "redwood",
  "silverpeak",
  "timberline",
  "westward",
];
const SUFFIXES = ["io", "com", "co", "ai", "app", "dev", "hq", "net", "org", "cloud"];
const RESULTS = [
  "Series B · 214 people · CTO found",
  "Public · 3,400 people · VP Eng found",
  "Seed · 18 people · Founder found",
  "Series A · 96 people · Head of Ops found",
];

interface LeadTimeline {
  start: number;
  normalEnd: number;
  kind: "normal" | "flaky" | "failed";
}

interface LeadCommon {
  id: string;
  label: string;
  worker: string;
}

const labelOf = (i: number) =>
  `${PREFIXES[i % PREFIXES.length]}.${SUFFIXES[Math.floor(i / PREFIXES.length)]}`;
const workerOf = (i: number) => `Researcher ${(i % FANOUT_WORKERS) + 1}`;
const baseCostOf = (i: number) => 0.002 + (i % 6) * 0.0012;
const resultOf = (i: number) => RESULTS[i % RESULTS.length]!;
const runningCost = (base: number, fraction: number) =>
  base * Math.max(0.08, Math.min(1, fraction));

const timelineOf = (i: number): LeadTimeline => {
  const wave = Math.floor(i / FANOUT_WORKERS);
  const start = wave * WAVE_MS + (i % 3) * 35;
  const normalEnd = start + 420 + (i % 5) * 95;
  const kind = i % 43 === 5 ? "failed" : i % 23 === 14 ? "flaky" : "normal";
  return { start, normalEnd, kind };
};

const normalTask = (i: number, line: LeadTimeline, elapsed: number): FanoutTask => {
  const base = baseCostOf(i);
  const common = { id: `lead-${i + 1}`, label: labelOf(i), worker: workerOf(i), attempts: 1 };
  if (elapsed < line.start) return { ...common, status: "queued" };
  if (elapsed < line.normalEnd) {
    const fraction = (elapsed - line.start) / (line.normalEnd - line.start);
    return { ...common, status: "running", start: line.start, cost: runningCost(base, fraction) };
  }
  return {
    ...common,
    status: "done",
    start: line.start,
    end: line.normalEnd,
    cost: base,
    result: resultOf(i),
  };
};

const flakyTask = (i: number, line: LeadTimeline, elapsed: number): FanoutTask => {
  const base = baseCostOf(i);
  const common = { id: `lead-${i + 1}`, label: labelOf(i), worker: workerOf(i) };
  if (elapsed < line.start) return { ...common, status: "queued", attempts: 1 };
  if (elapsed < line.normalEnd) {
    const fraction = (elapsed - line.start) / (line.normalEnd - line.start);
    return {
      ...common,
      status: "running",
      attempts: 1,
      start: line.start,
      cost: runningCost(base, fraction),
    };
  }
  if (elapsed < line.normalEnd + 620) {
    return {
      ...common,
      status: "retrying",
      attempts: 2,
      start: line.start,
      cost: base,
      error: "Rate limited by the enrichment API (429)",
    };
  }
  return {
    ...common,
    status: "done",
    attempts: 2,
    start: line.start,
    end: line.normalEnd + 620,
    cost: base + 0.0012,
    result: resultOf(i),
  };
};

const retriedFailedTask = (
  i: number,
  line: LeadTimeline,
  elapsed: number,
  retryAt: number,
  base: number,
  common: LeadCommon,
): FanoutTask => {
  if (elapsed < retryAt + 520) {
    return { ...common, status: "retrying", attempts: 3, start: line.start, cost: base };
  }
  if (elapsed < retryAt + 980) {
    const fraction = (elapsed - retryAt) / 460;
    return {
      ...common,
      status: "running",
      attempts: 3,
      start: retryAt,
      cost: runningCost(base, fraction),
    };
  }
  return {
    ...common,
    status: "done",
    attempts: 3,
    start: retryAt,
    end: retryAt + 980,
    cost: base + 0.0024,
    result: resultOf(i),
  };
};

const failedTask = (
  i: number,
  line: LeadTimeline,
  elapsed: number,
  retryAt: number | undefined,
): FanoutTask => {
  const base = baseCostOf(i);
  const common = { id: `lead-${i + 1}`, label: labelOf(i), worker: workerOf(i) };
  if (elapsed < line.start) return { ...common, status: "queued", attempts: 2 };
  if (retryAt !== undefined) return retriedFailedTask(i, line, elapsed, retryAt, base, common);
  if (elapsed < line.normalEnd) {
    const fraction = (elapsed - line.start) / (line.normalEnd - line.start);
    return {
      ...common,
      status: "running",
      attempts: 2,
      start: line.start,
      cost: runningCost(base, fraction),
    };
  }
  return {
    ...common,
    status: "failed",
    attempts: 2,
    start: line.start,
    end: line.normalEnd,
    cost: base,
    error: "Timed out after 30s",
  };
};

export const buildFanoutTasks = (elapsed: number, retried: Record<string, number>): FanoutTask[] =>
  Array.from({ length: FANOUT_TOTAL }, (_, i) => {
    const line = timelineOf(i);
    if (line.kind === "failed") return failedTask(i, line, elapsed, retried[`lead-${i + 1}`]);
    if (line.kind === "flaky") return flakyTask(i, line, elapsed);
    return normalTask(i, line, elapsed);
  });

export interface BatchQueueResponse {
  jobs: {
    jobId: string;
    target: string;
    phase: FanoutTaskStatus;
    node?: string;
    startedMs?: number;
    finishedMs?: number;
    spendCny?: number;
    summary?: string;
    reason?: string;
  }[];
}

const phaseOf = (index: number): FanoutTaskStatus => {
  if (index < 30) return "done";
  if (index < 36) return "running";
  if (index < 39) return "retrying";
  if (index < 42) return "failed";
  return "queued";
};

const reasonOf = (phase: FanoutTaskStatus): string | undefined => {
  if (phase === "failed") return "上游超时（504）";
  if (phase === "retrying") return "触发限流重试";
  return undefined;
};

export const BATCH_QUEUE_RESPONSE: BatchQueueResponse = {
  jobs: Array.from({ length: 48 }, (_, index) => {
    const phase = phaseOf(index);
    const queued = phase === "queued";
    const finished = phase === "done" || phase === "failed";
    return {
      jobId: `crawl-${index + 1}`,
      target: `doc-${index + 1}.internal`,
      phase,
      node: `解析节点 ${(index % 8) + 1}`,
      startedMs: queued ? undefined : index * 90,
      finishedMs: finished ? index * 90 + 620 : undefined,
      spendCny: queued ? undefined : 0.015,
      summary: phase === "done" ? "提取 14 个段落并写入索引" : undefined,
      reason: reasonOf(phase),
    };
  }),
};

export const toFanoutGridData = (res: BatchQueueResponse): FanoutGridData =>
  res.jobs.map((job) => ({
    id: job.jobId,
    label: job.target,
    status: job.phase,
    worker: job.node,
    start: job.startedMs,
    end: job.finishedMs,
    cost: job.spendCny,
    result: job.summary,
    error: job.reason,
  }));
