import type { StatsOverviewData, StatsPeriodOption } from "@matt-ui/motion";
import { Activity, Layers, TrendingUp, Users } from "lucide-react";

export type StatsDemoPeriodId = "7d" | "30d" | "quarter";

export const STATS_DEMO_PERIODS: StatsPeriodOption[] = [
  { id: "7d", label: "近 7 天", compareLabel: "较上期" },
  { id: "30d", label: "近 30 天", compareLabel: "较上期" },
  { id: "quarter", label: "本季度", compareLabel: "较上季" },
];

export const STATS_DEMO_DATA: Record<StatsDemoPeriodId, StatsOverviewData> = {
  "7d": {
    compareLabel: "较上期",
    metrics: [
      {
        id: "mrr",
        label: "月度经常性收入",
        value: 48200,
        prefix: "¥",
        delta: "+6.4%",
        tone: "positive",
        direction: "up",
        goalPct: 72,
        goalLabel: "周目标 72%",
        sparkline: [32, 34, 31, 40, 44, 48],
        icon: <TrendingUp className="size-4" />,
      },
      {
        id: "users",
        label: "活跃开发者",
        value: 3420,
        delta: "+11.2%",
        tone: "positive",
        direction: "up",
        goalPct: 81,
        goalLabel: "留存率 81%",
        sparkline: [25, 27, 26, 30, 32, 34],
        icon: <Users className="size-4" />,
      },
      {
        id: "installs",
        label: "Registry 安装次数",
        value: 18640,
        delta: "+22.8%",
        tone: "positive",
        direction: "up",
        goalPct: 88,
        goalLabel: "周增长 88%",
        sparkline: [12, 13, 15, 16, 17, 19],
        icon: <Layers className="size-4" />,
      },
      {
        id: "latency",
        label: "P95 响应耗时",
        value: 16,
        suffix: "ms",
        delta: "-3ms",
        tone: "positive",
        direction: "down",
        goalPct: 94,
        goalLabel: "SLA 达标 94%",
        sparkline: [21, 20, 19, 18, 17, 16],
        icon: <Activity className="size-4" />,
      },
    ],
  },
  "30d": {
    compareLabel: "较上期",
    metrics: [
      {
        id: "mrr",
        label: "月度经常性收入",
        value: 186500,
        prefix: "¥",
        delta: "+14.2%",
        tone: "positive",
        direction: "up",
        goalPct: 86,
        goalLabel: "月目标 86%",
        sparkline: [110, 128, 122, 154, 168, 186],
        icon: <TrendingUp className="size-4" />,
      },
      {
        id: "users",
        label: "活跃开发者",
        value: 12840,
        delta: "+19.5%",
        tone: "positive",
        direction: "up",
        goalPct: 84,
        goalLabel: "留存率 84%",
        sparkline: [84, 92, 98, 109, 118, 128],
        icon: <Users className="size-4" />,
      },
      {
        id: "installs",
        label: "Registry 安装次数",
        value: 74920,
        delta: "+31.4%",
        tone: "positive",
        direction: "up",
        goalPct: 92,
        goalLabel: "月增长 92%",
        sparkline: [42, 48, 55, 63, 69, 75],
        icon: <Layers className="size-4" />,
      },
      {
        id: "latency",
        label: "P95 响应耗时",
        value: 15,
        suffix: "ms",
        delta: "-5ms",
        tone: "positive",
        direction: "down",
        goalPct: 97,
        goalLabel: "SLA 达标 97%",
        sparkline: [22, 20, 18, 17, 16, 15],
        icon: <Activity className="size-4" />,
      },
    ],
  },
  quarter: {
    compareLabel: "较上季",
    metrics: [
      {
        id: "mrr",
        label: "季度经常性收入",
        value: 542800,
        prefix: "¥",
        delta: "+38.6%",
        tone: "positive",
        direction: "up",
        goalPct: 95,
        goalLabel: "季目标 95%",
        sparkline: [290, 340, 395, 448, 498, 543],
        icon: <TrendingUp className="size-4" />,
      },
      {
        id: "users",
        label: "活跃开发者",
        value: 36400,
        delta: "+42.1%",
        tone: "positive",
        direction: "up",
        goalPct: 89,
        goalLabel: "留存率 89%",
        sparkline: [210, 240, 278, 312, 340, 364],
        icon: <Users className="size-4" />,
      },
      {
        id: "installs",
        label: "Registry 安装次数",
        value: 238400,
        delta: "+64.0%",
        tone: "positive",
        direction: "up",
        goalPct: 98,
        goalLabel: "季增长 98%",
        sparkline: [110, 138, 164, 192, 218, 238],
        icon: <Layers className="size-4" />,
      },
      {
        id: "latency",
        label: "P95 响应耗时",
        value: 14,
        suffix: "ms",
        delta: "-7ms",
        tone: "positive",
        direction: "down",
        goalPct: 99,
        goalLabel: "SLA 达标 99%",
        sparkline: [23, 21, 19, 17, 15, 14],
        icon: <Activity className="size-4" />,
      },
    ],
  },
};

export interface AnalyticsApiResponse {
  period_compare: string;
  kpis: {
    code: string;
    title: string;
    current: number;
    diff_pct: number;
    target_ratio: number;
    trend: number[];
  }[];
}

export const ANALYTICS_API_RESPONSE: AnalyticsApiResponse = {
  period_compare: "vs last month",
  kpis: [
    {
      code: "arr",
      title: "Annual recurring revenue",
      current: 2480000,
      diff_pct: 18.4,
      target_ratio: 0.91,
      trend: [182, 196, 205, 224, 236, 248],
    },
    {
      code: "workspaces",
      title: "Paid workspaces",
      current: 1640,
      diff_pct: 12.1,
      target_ratio: 0.84,
      trend: [120, 130, 138, 146, 155, 164],
    },
  ],
};

export const toStatsOverviewData = (res: AnalyticsApiResponse): StatsOverviewData => ({
  compareLabel: res.period_compare,
  metrics: res.kpis.map((item) => ({
    id: item.code,
    label: item.title,
    value: item.current,
    delta: `${item.diff_pct >= 0 ? "+" : ""}${item.diff_pct.toFixed(1)}%`,
    tone: item.diff_pct >= 0 ? "positive" : "negative",
    direction: item.diff_pct >= 0 ? "up" : "down",
    goalPct: Math.round(item.target_ratio * 100),
    goalLabel: `Goal ${Math.round(item.target_ratio * 100)}%`,
    sparkline: item.trend,
  })),
});
