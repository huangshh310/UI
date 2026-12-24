import type { MetricsDailyPoint, MetricsDashboardData } from "@matt-ui/motion";

const buildSalesSeries = (): MetricsDailyPoint[] => {
  const anchor = new Date(2026, 11, 24);
  const totalDays = 180;
  const rows: MetricsDailyPoint[] = [];

  for (let i = totalDays - 1; i >= 0; i -= 1) {
    const date = new Date(anchor);
    date.setDate(anchor.getDate() - i);
    const dayIndex = totalDays - 1 - i;
    const growth = 0.72 + (dayIndex / totalDays) * 0.44;
    const cycle = Math.sin(dayIndex * 0.85) * 0.19 + Math.cos(dayIndex * 0.37) * 0.11;
    const spike = dayIndex % 7 === 3 || dayIndex % 7 === 4 ? 0.16 : dayIndex % 7 === 0 ? -0.1 : 0;
    const orders = Math.max(60, Math.round(132 * growth * (1 + cycle + spike)));
    const aov = 64.2 + Math.sin(dayIndex * 0.42) * 2.4 + (dayIndex / totalDays) * 1.9;
    const revenue = Math.round(orders * aov);
    const refundRate =
      dayIndex >= 150 ? 0.021 : dayIndex >= 120 ? 0.02 : dayIndex >= 90 ? 0.022 : 0.025;
    const refunded = Math.max(1, Math.round(orders * refundRate));
    rows.push({ date, revenue, orders, refunded });
  }
  return rows;
};

export const METRICS_DASHBOARD_SAMPLE_DATA: MetricsDashboardData = {
  title: "销售概览",
  site: "北风严选商店",
  currency: "USD",
  points: buildSalesSeries(),
  products: [
    { name: "亚麻廓形衬衫", share: 0.22 },
    { name: "日常通勤托特包", share: 0.16 },
    { name: "美利奴圆领羊毛衫", share: 0.13 },
    { name: "低帮帆布运动鞋", share: 0.09 },
    { name: "美利奴针织冷帽", share: 0.06 },
  ],
  channels: [
    { name: "官方商城", share: 0.46 },
    { name: "社交内容电商", share: 0.21 },
    { name: "品牌集合平台", share: 0.14 },
    { name: "渠道批发分销", share: 0.11 },
    { name: "线下快闪空间", share: 0.05 },
  ],
};
