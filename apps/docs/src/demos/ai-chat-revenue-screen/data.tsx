/**
 * AiChatRevenueScreen 展示站示例数据。
 */
import type { AiChatRevenueScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const REVENUE_SCREEN_SAMPLE_DATA: AiChatRevenueScreenData = {
  title: "Q3 营收增长与区域复盘",
  subtitle: "按周跟踪同比增速、区域贡献及季度末达成预测",
  datasetLabel: "数仓实时口径",
  ranges: [
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
    { id: "ytd", label: "年初至今" },
    { id: "12m", label: "近 12 个月" },
  ],
  messages: [
    {
      id: "rev-m1",
      role: "user",
      content: "汇总 Q3 到目前的周度营收同比趋势，并判断按当前节奏能否突破 1,850 万季度末目标。",
      timestamp: "10:18",
    },
    {
      id: "rev-m2",
      role: "assistant",
      content:
        "截至第 8 周，本季累计确认营收 1,284 万元，同比增长 26.4%。大客年付增购推动第 6 至第 8 周斜率明显抬升，按 90% 置信区间预测季末大概率落在 1,810 万至 2,020 万元之间。",
      timestamp: "10:18",
      kpis: [
        {
          id: "kpi-total",
          label: "本季累计营收",
          value: 12840000,
          delta: "+26.4%",
          trend: "up",
          note: "较去年同期增加 268 万",
        },
        {
          id: "kpi-nrr",
          label: "净金额留存 (NRR)",
          value: 118.4,
          formattedValue: "118.4%",
          delta: "+3.8pt",
          trend: "up",
          note: "企业版扩席率 22.1%",
        },
        {
          id: "kpi-arpu",
          label: "客单价 (ARPU)",
          value: 46800,
          delta: "+11.2%",
          trend: "up",
          note: "多工作区方案占比升至 41%",
        },
        {
          id: "kpi-churn",
          label: "月度流失率",
          value: 1.4,
          formattedValue: "1.4%",
          delta: "-0.3pt",
          trend: "up",
          note: "低于 2.0% 预警线",
        },
      ],
      showAnalytics: true,
      insights: [
        "华东与华南两个核心大区贡献了 62.3% 的本季营收，续约提前锁定率达到 78%。",
        "第 6 周起推出季度包折扣策略后，周均新签额由 156 万提升至 184 万。",
        "预测模型显示第 11 周起企业采购集中回款，置信下限仍高于 1,780 万基准线。",
      ],
      sourceNote: "数据来源：财务确认收入表 dw_rev_weekly · 最近同步 5 分钟前",
    },
  ],
  yoySeries: [
    { id: "w1", period: "W1", current: 1320000, previous: 1080000 },
    { id: "w2", period: "W2", current: 1410000, previous: 1150000 },
    { id: "w3", period: "W3", current: 1490000, previous: 1190000 },
    { id: "w4", period: "W4", current: 1540000, previous: 1260000 },
    { id: "w5", period: "W5", current: 1620000, previous: 1290000 },
    { id: "w6", period: "W6", current: 1740000, previous: 1360000 },
    { id: "w7", period: "W7", current: 1810000, previous: 1410000 },
    { id: "w8", period: "W8", current: 1910000, previous: 1480000 },
  ],
  regions: [
    {
      id: "east",
      name: "华东大区",
      revenue: 5120000,
      share: 39.9,
      growth: "+31.4%",
      trend: "up",
      accounts: 148,
    },
    {
      id: "south",
      name: "华南大区",
      revenue: 2880000,
      share: 22.4,
      growth: "+24.1%",
      trend: "up",
      accounts: 94,
    },
    {
      id: "north",
      name: "华北大区",
      revenue: 2490000,
      share: 19.4,
      growth: "+18.6%",
      trend: "up",
      accounts: 81,
    },
    {
      id: "overseas",
      name: "亚太及海外",
      revenue: 1520000,
      share: 11.8,
      growth: "+29.0%",
      trend: "up",
      accounts: 52,
    },
    {
      id: "west",
      name: "中西部大区",
      revenue: 830000,
      share: 6.5,
      growth: "-2.4%",
      trend: "down",
      accounts: 34,
    },
  ],
  forecastSeries: [
    { id: "f-w5", period: "W5", actual: 1620000, projected: 1620000, low: 1580000, high: 1660000 },
    { id: "f-w6", period: "W6", actual: 1740000, projected: 1740000, low: 1690000, high: 1790000 },
    { id: "f-w7", period: "W7", actual: 1810000, projected: 1810000, low: 1750000, high: 1870000 },
    { id: "f-w8", period: "W8", actual: 1910000, projected: 1910000, low: 1840000, high: 1980000 },
    { id: "f-w9", period: "W9", projected: 1980000, low: 1870000, high: 2090000 },
    { id: "f-w10", period: "W10", projected: 2060000, low: 1920000, high: 2210000 },
    { id: "f-w11", period: "W11", projected: 2150000, low: 1980000, high: 2330000 },
    { id: "f-w12", period: "W12", projected: 2240000, low: 2040000, high: 2460000 },
  ],
  forecastTarget: 2050000,
  followUps: [
    "拆解中西部大区下滑原因",
    "按行业对比企业版净留存率",
    "测算若续约折扣收紧 2% 的毛利影响",
  ],
};

export interface RawRevenueReportPayload {
  reportTitle: string;
  summaryText: string;
  quarterTotal: number;
  yoyGrowthLabel: string;
  weeklyRows: { week: string; thisYear: number; lastYear: number }[];
  regionRows: { code: string; title: string; amount: number; pct: number; yoy: string }[];
}

export const RAW_REVENUE_REPORT: RawRevenueReportPayload = {
  reportTitle: "财务接口直连 · 月度营收透视",
  summaryText: "以下指标由业务财务报表接口经 adapter 实时转换，可直接切换周度与区域视图核查。",
  quarterTotal: 8420000,
  yoyGrowthLabel: "+19.6%",
  weeklyRows: [
    { week: "第1周", thisYear: 1820000, lastYear: 1510000 },
    { week: "第2周", thisYear: 2010000, lastYear: 1690000 },
    { week: "第3周", thisYear: 2210000, lastYear: 1840000 },
    { week: "第4周", thisYear: 2380000, lastYear: 1990000 },
  ],
  regionRows: [
    { code: "r-east", title: "华东直营", amount: 4520000, pct: 53.7, yoy: "+23.4%" },
    { code: "r-north", title: "华北政企", amount: 2310000, pct: 27.4, yoy: "+16.2%" },
    { code: "r-south", title: "华南渠道", amount: 1590000, pct: 18.9, yoy: "+14.0%" },
  ],
};
