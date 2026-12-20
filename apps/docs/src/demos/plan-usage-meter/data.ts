/**
 * PlanUsageMeter 示例数据。正式组件不内置任何用量数据，这里的数据只服务于展示站示例。
 */
import type { PlanUsageData, PlanUsageDay, PlanUsagePeriod } from "@matt-ui/motion";

export const USAGE_METER_PERIODS: PlanUsagePeriod[] = [
  { id: "current", label: "本月" },
  { id: "previous", label: "上月" },
  { id: "7d", label: "近 7 天" },
];

export type UsageMeterPeriodId = "current" | "previous" | "7d";

const DAILY_CURRENT: PlanUsageDay[] = Array.from({ length: 28 }, (_, i) => ({
  label: `12/${String(i + 1).padStart(2, "0")}`,
  value: i >= 22 ? null : Math.round(1350 + Math.sin(i * 0.7) * 420 + i * 32),
}));

export const USAGE_BY_PERIOD: Record<UsageMeterPeriodId, PlanUsageData> = {
  current: {
    total: 50000,
    categories: [
      { id: "codegen", label: "代码生成", value: 21400 },
      { id: "agents", label: "智能体任务", value: 12800 },
      { id: "retrieval", label: "知识库检索", value: 6200 },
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
    categories: [
      { id: "codegen", label: "代码生成", value: 28200 },
      { id: "agents", label: "智能体任务", value: 14900 },
      { id: "retrieval", label: "知识库检索", value: 6900 },
    ],
    limits: [
      { label: "并发 Worker", used: 24, total: 24 },
      { label: "向量存储", used: 48.2, total: 50, unit: "GB", decimals: 1 },
      { label: "成员席位", used: 12, total: null },
    ],
  },
  "7d": {
    total: 15000,
    categories: [
      { id: "codegen", label: "代码生成", value: 6400 },
      { id: "agents", label: "智能体任务", value: 3800 },
      { id: "retrieval", label: "知识库检索", value: 1950 },
    ],
  },
};

/** 模拟业务后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface QuotaApiResponse {
  subscription: { tier: string; monthly_quota: number; renews_at: string };
  breakdown: { feature_key: string; feature_name: string; consumed: number }[];
}

export const QUOTA_API_RESPONSE: QuotaApiResponse = {
  subscription: { tier: "Team", monthly_quota: 120000, renews_at: "2027-01-01T00:00:00Z" },
  breakdown: [
    { feature_key: "chat", feature_name: "Chat completions", consumed: 46200 },
    { feature_key: "embed", feature_name: "Embeddings", consumed: 21800 },
    { feature_key: "image", feature_name: "Image generation", consumed: 9400 },
  ],
};

export const toPlanUsage = (response: QuotaApiResponse): PlanUsageData => ({
  total: response.subscription.monthly_quota,
  resetAt: response.subscription.renews_at,
  categories: response.breakdown.map((row) => ({
    id: row.feature_key,
    label: row.feature_name,
    value: row.consumed,
  })),
});
