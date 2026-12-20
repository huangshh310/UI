import type {
  PlannedRun,
  RateLimitBlackoutWindow,
  RateLimitMetricsConfig,
  RateLimitPlannerData,
  RateLimitPool,
  RateLimitScheduleSegment,
} from "@matt-ui/ui";

export const BASIC_PLAN_RUNS: PlannedRun[] = [
  { id: "triage", name: "收件箱分诊", start: 480, peak: 46_000, rise: 30, halfLife: 60 },
  { id: "research", name: "线索调研", start: 890, peak: 82_000, rise: 60, halfLife: 90 },
  { id: "report", name: "报告生成", start: 930, peak: 74_000, rise: 40, halfLife: 60 },
  { id: "review", name: "代码评审", start: 1110, peak: 36_000, rise: 30, halfLife: 45 },
];

export const BASIC_PLAN_DATA: RateLimitPlannerData = {
  runs: BASIC_PLAN_RUNS,
  limit: 120_000,
  buffer: 0.8,
  startHour: 6,
  now: 630,
  checkpoint: { at: 1380, label: "夜间批处理" },
};

export const CLASSIC_PLAN_RUNS: PlannedRun[] = [
  { id: "ingest", name: "文档索引入库", start: 420, peak: 52_000, rise: 25, halfLife: 55 },
  { id: "eval", name: "回归评测套件", start: 780, peak: 68_000, rise: 35, halfLife: 70 },
  { id: "digest", name: "晚间摘要聚合", start: 1140, peak: 58_000, rise: 30, halfLife: 60 },
];

export const CLASSIC_ACTUAL_LOAD: readonly number[] = [
  4_000, 6_000, 12_000, 28_000, 48_000, 56_000, 50_000, 38_000, 28_000, 22_000, 18_000, 16_000,
  14_000,
];

export const CLASSIC_PLAN_DATA: RateLimitPlannerData = {
  runs: CLASSIC_PLAN_RUNS,
  limit: 120_000,
  buffer: 0.8,
  startHour: 6,
  now: 720,
  actual: CLASSIC_ACTUAL_LOAD,
  checkpoint: { at: 1320, label: "配额重置" },
};

export const EXTENSIONS_POOLS: RateLimitPool[] = [
  { id: "anthropic", label: "Anthropic Tier 3", limit: 120_000, buffer: 0.8 },
  { id: "openai", label: "OpenAI Tier 4", limit: 160_000, buffer: 0.8 },
];

export const EXTENSIONS_METRICS: RateLimitMetricsConfig = {
  tpm: { limit: 120_000, buffer: 0.8 },
  rpm: { limit: 140, buffer: 0.8 },
  concurrency: { limit: 24, buffer: 0.8 },
};

export const EXTENSIONS_LIMIT_SCHEDULE: RateLimitScheduleSegment[] = [
  { from: 360, limit: 120_000 },
  { from: 1260, limit: 160_000 },
];

export const EXTENSIONS_BLACKOUT_WINDOWS: RateLimitBlackoutWindow[] = [
  { start: 570, end: 660, label: "早高峰禁排" },
];

export const EXTENSIONS_INITIAL_RUNS: PlannedRun[] = [
  {
    id: "triage",
    name: "客服分诊",
    start: 480,
    peak: 42_000,
    rpm: 65,
    concurrency: 10,
    rise: 25,
    halfLife: 50,
    pool: "anthropic",
    priority: "high",
    days: "daily",
  },
  {
    id: "research",
    name: "线索深研",
    start: 880,
    peak: 82_000,
    rpm: 110,
    concurrency: 16,
    rise: 50,
    halfLife: 80,
    pool: "anthropic",
    priority: "high",
    pinned: true,
    days: "weekdays",
  },
  {
    id: "report",
    name: "日报批生成",
    start: 920,
    peak: 74_000,
    rpm: 95,
    concurrency: 14,
    rise: 35,
    halfLife: 60,
    pool: "anthropic",
    priority: "low",
    window: [780, 1290],
    days: "weekdays",
  },
  {
    id: "weekend-sync",
    name: "周末全量重建",
    start: 780,
    peak: 92_000,
    rpm: 110,
    concurrency: 18,
    rise: 45,
    halfLife: 90,
    pool: "anthropic",
    days: "weekend",
  },
  {
    id: "oai-eval",
    name: "离线评测集",
    start: 720,
    peak: 58_000,
    rpm: 60,
    concurrency: 10,
    rise: 30,
    halfLife: 55,
    pool: "openai",
    days: "daily",
  },
];

export const EXTENSIONS_PLAN_DATA: RateLimitPlannerData = {
  runs: EXTENSIONS_INITIAL_RUNS,
  limit: 120_000,
  buffer: 0.8,
  startHour: 6,
  now: 630,
  checkpoint: { at: 1380, label: "夜间批处理" },
  pools: EXTENSIONS_POOLS,
  metrics: EXTENSIONS_METRICS,
  limitSchedule: EXTENSIONS_LIMIT_SCHEDULE,
  blackoutWindows: EXTENSIONS_BLACKOUT_WINDOWS,
  costPerMillionTokens: 3.5,
};

export interface QuotaScheduleApiResponse {
  windowOriginHour: number;
  maxTokensPerMin: number;
  safeRatio: number;
  currentMinute: number;
  pricePerMillion: number;
  tasks: {
    taskId: string;
    label: string;
    scheduledMinute: number;
    peakTokensPerMin: number;
    rampMinutes: number;
    decayMinutes: number;
  }[];
}

export const QUOTA_SCHEDULE_API_RESPONSE: QuotaScheduleApiResponse = {
  windowOriginHour: 6,
  maxTokensPerMin: 140_000,
  safeRatio: 0.8,
  currentMinute: 600,
  pricePerMillion: 2.8,
  tasks: [
    {
      taskId: "crawl",
      label: "Index Sync",
      scheduledMinute: 510,
      peakTokensPerMin: 48_000,
      rampMinutes: 25,
      decayMinutes: 50,
    },
    {
      taskId: "rag",
      label: "Embedding Backfill",
      scheduledMinute: 840,
      peakTokensPerMin: 86_000,
      rampMinutes: 45,
      decayMinutes: 75,
    },
    {
      taskId: "summary",
      label: "Daily Digest",
      scheduledMinute: 880,
      peakTokensPerMin: 72_000,
      rampMinutes: 35,
      decayMinutes: 60,
    },
  ],
};

export const toRateLimitPlannerData = (res: QuotaScheduleApiResponse): RateLimitPlannerData => ({
  limit: res.maxTokensPerMin,
  buffer: res.safeRatio,
  startHour: res.windowOriginHour,
  now: res.currentMinute,
  costPerMillionTokens: res.pricePerMillion,
  runs: res.tasks.map((task) => ({
    id: task.taskId,
    name: task.label,
    start: task.scheduledMinute,
    peak: task.peakTokensPerMin,
    rise: task.rampMinutes,
    halfLife: task.decayMinutes,
  })),
});
