"use client";

import { MetricsDashboard } from "@matt-ui/motion";
import { METRICS_DASHBOARD_SAMPLE_DATA } from "./data";

interface AnalyticsPayload {
  workspace: string;
  dailyRows: readonly {
    dayIso: string;
    gmvCny: number;
    orderTotal: number;
    refundCount: number;
  }[];
  topSku: readonly { title: string; ratio: number }[];
  trafficSources: readonly { label: string; ratio: number }[];
}

const CNY_PAYLOAD: AnalyticsPayload = {
  workspace: "星澜家居旗舰店",
  dailyRows: METRICS_DASHBOARD_SAMPLE_DATA.points.map((point) => ({
    dayIso: point.date instanceof Date ? point.date.toISOString() : point.date,
    gmvCny: Math.round(point.revenue * 7.1),
    orderTotal: point.orders,
    refundCount: point.refunded ?? 0,
  })),
  topSku: [
    { title: "原木极简落地灯", ratio: 0.28 },
    { title: "手工粗陶咖啡杯组", ratio: 0.19 },
    { title: "羊羔绒模块沙发", ratio: 0.15 },
    { title: "北欧格纹盖毯", ratio: 0.11 },
  ],
  trafficSources: [
    { label: "小程序商城", ratio: 0.44 },
    { label: "内容种草导流", ratio: 0.26 },
    { label: "会员复购推送", ratio: 0.18 },
    { label: "线下展厅扫码", ratio: 0.12 },
  ],
};

export default function MetricsDashboardAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[880px]">
      <MetricsDashboard
        data={CNY_PAYLOAD}
        adapter={(source) => ({
          title: "店铺营收看板",
          site: source.workspace,
          currency: "CNY",
          points: source.dailyRows.map((row) => ({
            date: row.dayIso,
            revenue: row.gmvCny,
            orders: row.orderTotal,
            refunded: row.refundCount,
          })),
          products: source.topSku.map((item) => ({ name: item.title, share: item.ratio })),
          channels: source.trafficSources.map((item) => ({ name: item.label, share: item.ratio })),
        })}
        defaultRange="90d"
      />
    </div>
  );
}
