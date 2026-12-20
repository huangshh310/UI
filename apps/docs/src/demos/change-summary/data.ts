/**
 * ChangeSummary 示例数据：周报指标快照与后端原始响应。
 */
import type { ChangeSummaryItem } from "@matt-ui/ui";

export const SNAPSHOT_A: ChangeSummaryItem[] = [
  {
    id: "active-users",
    label: "活跃用户",
    value: 18200,
    previousValue: 17150,
    goodWhen: "up",
    detail: "较上周同期",
    sparkline: [12, 13, 12, 14, 13, 15, 16, 15, 17, 16, 17, 18],
  },
  {
    id: "activation",
    label: "激活率",
    value: 41,
    previousValue: 38,
    unit: "%",
    goodWhen: "up",
    detail: "较上周期提升 3 个百分点",
    sparkline: [32, 33, 34, 33, 35, 36, 37, 38, 39, 39, 40, 41],
  },
  {
    id: "churn",
    label: "流失率",
    value: 2.1,
    previousValue: 2.6,
    unit: "%",
    goodWhen: "down",
    detail: "连续三周下降",
    sparkline: [34, 32, 31, 30, 29, 28, 26, 25, 24, 23, 22, 21],
  },
  {
    id: "tickets",
    label: "支持工单",
    value: 312,
    previousValue: 273,
    goodWhen: "down",
    detail: "新版引导上线前积压",
    sparkline: [9, 8, 8, 9, 10, 9, 10, 11, 10, 11, 12, 12],
  },
];

export const SNAPSHOT_B: ChangeSummaryItem[] = SNAPSHOT_A.map((metric) => {
  const bumps: Record<string, number> = {
    "active-users": 18640,
    activation: 42,
    churn: 2.0,
    tickets: 298,
  };
  return { ...metric, value: bumps[metric.id] ?? metric.value };
});

/** 后端原始响应：字段命名由业务接口决定 */
export interface KpiDigestResponse {
  window: string;
  kpis: {
    code: string;
    title: string;
    current: number;
    baseline: number;
    higherIsBetter: boolean;
    trend: number[];
  }[];
}

export const KPI_DIGEST_RESPONSE: KpiDigestResponse = {
  window: "Last 30 days",
  kpis: [
    {
      code: "arr",
      title: "ARR",
      current: 4_820_000,
      baseline: 4_310_000,
      higherIsBetter: true,
      trend: [38, 39, 41, 42, 44, 46, 48],
    },
    {
      code: "nrr",
      title: "Net revenue retention",
      current: 112,
      baseline: 109,
      higherIsBetter: true,
      trend: [104, 106, 107, 109, 110, 111, 112],
    },
    {
      code: "cac",
      title: "Blended CAC",
      current: 1840,
      baseline: 1620,
      higherIsBetter: false,
      trend: [15, 16, 16, 17, 17, 18, 18],
    },
  ],
};

export const toChangeSummaryItems = (res: KpiDigestResponse): ChangeSummaryItem[] =>
  res.kpis.map((kpi) => ({
    id: kpi.code,
    label: kpi.title,
    value: kpi.current,
    previousValue: kpi.baseline,
    unit: kpi.code === "nrr" ? "%" : undefined,
    goodWhen: kpi.higherIsBetter ? "up" : "down",
    sparkline: kpi.trend,
  }));
