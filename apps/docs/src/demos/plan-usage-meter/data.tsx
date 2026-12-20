import type {
  PlanUsageCategory,
  PlanUsageDay,
  PlanUsageLimit,
  PlanUsagePeriod,
} from "@matt-ui/motion";

export const USAGE_METER_PERIODS: PlanUsagePeriod[] = [
  { id: "current", label: "本月" },
  { id: "previous", label: "上月" },
  { id: "7d", label: "近 7 天" },
];

export interface UsageMeterPreset {
  total: number;
  used: PlanUsageCategory[];
  daily?: PlanUsageDay[];
  limits?: PlanUsageLimit[];
  resetAt?: string;
}

const DAILY_CURRENT: PlanUsageDay[] = Array.from({ length: 28 }, (_, i) => ({
  label: `12/${String(i + 1).padStart(2, "0")}`,
  value: i >= 22 ? null : Math.round(1350 + Math.sin(i * 0.7) * 420 + i * 32),
}));

const BLUE_1 = "var(--ui-trail)";
const BLUE_2 = "color-mix(in srgb, var(--ui-trail) 62%, var(--ui-card))";
const BLUE_3 = "color-mix(in srgb, var(--ui-trail) 34%, var(--ui-card))";

export type UsageMeterPeriodId = "current" | "previous" | "7d";

export const USAGE_METER_PRESETS: Record<UsageMeterPeriodId, UsageMeterPreset> = {
  current: {
    total: 50000,
    used: [
      { label: "代码生成", value: 21400, color: BLUE_1 },
      { label: "智能体任务", value: 12800, color: BLUE_2 },
      { label: "知识库检索", value: 6200, color: BLUE_3 },
    ],
    daily: DAILY_CURRENT,
    limits: [
      { label: "并发 Worker", used: 18, total: 24 },
      { label: "向量存储", used: 42.6, total: 50, unit: "GB", decimals: 1 },
      { label: "成员席位", used: 14, total: null },
    ],
    resetAt: "2027-01-01T00:00:00Z",
  },
  previous: {
    total: 50000,
    used: [
      { label: "代码生成", value: 28200, color: BLUE_1 },
      { label: "智能体任务", value: 14900, color: BLUE_2 },
      { label: "知识库检索", value: 6900, color: BLUE_3 },
    ],
    limits: [
      { label: "并发 Worker", used: 24, total: 24 },
      { label: "向量存储", used: 48.2, total: 50, unit: "GB", decimals: 1 },
      { label: "成员席位", used: 12, total: null },
    ],
  },
  "7d": {
    total: 15000,
    used: [
      { label: "代码生成", value: 6400, color: BLUE_1 },
      { label: "智能体任务", value: 3800, color: BLUE_2 },
      { label: "知识库检索", value: 1950, color: BLUE_3 },
    ],
  },
};
