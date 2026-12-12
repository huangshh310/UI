"use client";

/**
 * 示例：ChangeSummary 周报面板——每行一个指标，按好坏着色趋势，
 * 数值滚动 tween，hover 行浮现基期值，迷你走势补充变化形态。
 * 每 6 秒在两组快照间切换，演示数值变化时的滚动动画。
 */
import { useEffect, useState } from "react";
import { ChangeSummary } from "@matt-ui/ui";
import type { ChangeSummaryMetric } from "@matt-ui/ui";

const SNAPSHOT_A: ChangeSummaryMetric[] = [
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

const SNAPSHOT_B: ChangeSummaryMetric[] = SNAPSHOT_A.map((metric) => {
  const bumps: Record<string, number> = {
    "active-users": 18640,
    activation: 42,
    churn: 2.0,
    tickets: 298,
  };
  return { ...metric, value: bumps[metric.id] ?? metric.value };
});

export default function ChangeSummaryBasicDemo() {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setFlipped((prev) => !prev), 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <ChangeSummary
      className="max-w-xl"
      title="本周变化"
      period="近 7 天"
      metrics={flipped ? SNAPSHOT_B : SNAPSHOT_A}
      footer="趋势颜色按「对业务是好是坏」而非涨跌方向着色；悬停任一行可查看上期基期值。"
    />
  );
}
