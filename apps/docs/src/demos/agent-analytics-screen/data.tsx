import type { AgentAnalyticsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_ANALYTICS_SAMPLE_DATA: AgentAnalyticsScreenData = {
  title: "项目智能体模型用量分析",
  subtitle: "按周期追踪各模型的调用频次、Token 消耗趋势、任务成功率与预估成本分布。",
  projectName: "ops-copilot-prod",
  periods: [
    { id: "24h", label: "近 24 小时" },
    { id: "7d", label: "近 7 天" },
    { id: "30d", label: "近 30 天" },
  ],
  defaultPeriod: "7d",
  summary: {
    totalRuns: 24680,
    runsDeltaPercent: 14.2,
    successRate: 98.7,
    successRateDeltaPercent: 0.6,
    totalTokens: 31450000,
    tokensDeltaPercent: 18.5,
    estimatedCostUsd: 412.85,
    costDeltaPercent: -2.4,
  },
  trend: [
    {
      id: "d1",
      label: "04-06",
      tokensByModel: {
        "nova-4": 1920000,
        "nova-mini": 1140000,
        "atlas-reason": 640000,
        "pulse-embed": 280000,
      },
    },
    {
      id: "d2",
      label: "04-07",
      tokensByModel: {
        "nova-4": 2180000,
        "nova-mini": 1260000,
        "atlas-reason": 720000,
        "pulse-embed": 310000,
      },
    },
    {
      id: "d3",
      label: "04-08",
      tokensByModel: {
        "nova-4": 2040000,
        "nova-mini": 1310000,
        "atlas-reason": 690000,
        "pulse-embed": 325000,
      },
    },
    {
      id: "d4",
      label: "04-09",
      tokensByModel: {
        "nova-4": 2460000,
        "nova-mini": 1480000,
        "atlas-reason": 840000,
        "pulse-embed": 350000,
      },
    },
    {
      id: "d5",
      label: "04-10",
      tokensByModel: {
        "nova-4": 2690000,
        "nova-mini": 1520000,
        "atlas-reason": 910000,
        "pulse-embed": 370000,
      },
    },
    {
      id: "d6",
      label: "04-11",
      tokensByModel: {
        "nova-4": 2580000,
        "nova-mini": 1440000,
        "atlas-reason": 880000,
        "pulse-embed": 360000,
      },
    },
    {
      id: "d7",
      label: "04-12",
      tokensByModel: {
        "nova-4": 2840000,
        "nova-mini": 1610000,
        "atlas-reason": 960000,
        "pulse-embed": 395000,
      },
    },
  ],
  models: [
    {
      id: "nova-4",
      name: "Nova-4",
      tier: "旗舰通用推理",
      tone: "primary",
      calls: 10840,
      sharePercent: 43.9,
      tokens: 16710000,
      costUsd: 248.4,
      successRate: 99.1,
      lastRunAt: "2026-04-12 16:48",
    },
    {
      id: "nova-mini",
      name: "Nova-Mini",
      tier: "高速路由与摘要",
      tone: "success",
      calls: 8120,
      sharePercent: 32.9,
      tokens: 9760000,
      costUsd: 54.2,
      successRate: 99.4,
      lastRunAt: "2026-04-12 16:49",
    },
    {
      id: "atlas-reason",
      name: "Atlas-Reason",
      tier: "深度根因分析",
      tone: "warning",
      calls: 3680,
      sharePercent: 14.9,
      tokens: 5640000,
      costUsd: 98.75,
      successRate: 97.6,
      lastRunAt: "2026-04-12 16:45",
    },
    {
      id: "pulse-embed",
      name: "Pulse-Embed",
      tier: "语义检索向量",
      tone: "info",
      calls: 2040,
      sharePercent: 8.3,
      tokens: 2390000,
      costUsd: 11.5,
      successRate: 99.8,
      lastRunAt: "2026-04-12 16:49",
    },
  ],
};

export interface RawModelTelemetryPayload {
  workspace: string;
  totals: { runs: number; passRate: number; tokens: number; usd: number };
  buckets: { key: string; day: string; usage: Record<string, number> }[];
  entries: {
    code: string;
    label: string;
    hits: number;
    ratio: number;
    tok: number;
    cost: number;
    updated: string;
  }[];
}

export const RAW_MODEL_TELEMETRY_PAYLOAD: RawModelTelemetryPayload = {
  workspace: "客服排障集群 · 模型计量周报",
  totals: { runs: 6420, passRate: 98.2, tokens: 7840000, usd: 112.4 },
  buckets: [
    { key: "b1", day: "周一", usage: { "nova-4": 1240000, "nova-mini": 720000 } },
    { key: "b2", day: "周二", usage: { "nova-4": 1410000, "nova-mini": 860000 } },
    { key: "b3", day: "周三", usage: { "nova-4": 1560000, "nova-mini": 940000 } },
  ],
  entries: [
    {
      code: "nova-4",
      label: "Nova-4",
      hits: 3820,
      ratio: 59.5,
      tok: 4920000,
      cost: 84.6,
      updated: "2026-04-12 15:20",
    },
    {
      code: "nova-mini",
      label: "Nova-Mini",
      hits: 2600,
      ratio: 40.5,
      tok: 2920000,
      cost: 27.8,
      updated: "2026-04-12 15:24",
    },
  ],
};
