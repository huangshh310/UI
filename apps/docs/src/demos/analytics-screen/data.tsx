import type { AnalyticsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const ANALYTICS_SAMPLE_DATA: AnalyticsScreenData = {
  title: "营收与增长分析",
  subtitle: "按周期追踪核心营收、渠道贡献、收入结构、热销产品与周度增长走势。",
  periods: [
    { id: "7d", label: "近 7 天" },
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
    { id: "ytd", label: "本年度至今" },
  ],
  defaultPeriod: "30d",
  kpis: [
    {
      id: "kpi-revenue",
      label: "总营收",
      value: 684200,
      deltaPercent: 16.4,
      comparisonLabel: "较上周期",
      kind: "currency",
    },
    {
      id: "kpi-customers",
      label: "活跃客户",
      value: 1842,
      deltaPercent: 9.8,
      comparisonLabel: "净增 164 家",
      kind: "number",
    },
    {
      id: "kpi-conversion",
      label: "转化率",
      value: 4.8,
      deltaPercent: 1.2,
      comparisonLabel: "付费转化",
      kind: "percent",
    },
    {
      id: "kpi-aov",
      label: "客单价",
      value: 4260,
      deltaPercent: -0.8,
      comparisonLabel: "均单金额",
      kind: "currency",
    },
  ],
  channels: [
    {
      id: "direct",
      name: "官网自助订阅",
      revenue: 312000,
      sharePercent: 45.6,
      deltaPercent: 18.5,
      orders: 528,
    },
    {
      id: "enterprise",
      name: "大客户直销",
      revenue: 196400,
      sharePercent: 28.7,
      deltaPercent: 14.2,
      orders: 64,
    },
    {
      id: "partner",
      name: "生态渠道分销",
      revenue: 114800,
      sharePercent: 16.8,
      deltaPercent: 9.6,
      orders: 142,
    },
    {
      id: "referral",
      name: "老客推荐计划",
      revenue: 61000,
      sharePercent: 8.9,
      deltaPercent: -2.1,
      orders: 98,
    },
  ],
  breakdown: [
    {
      id: "seg-new",
      label: "新签年付订阅",
      value: 298000,
      sharePercent: 43.6,
      deltaPercent: 19.4,
      tone: "primary",
    },
    {
      id: "seg-renewal",
      label: "老客续约留存",
      value: 234200,
      sharePercent: 34.2,
      deltaPercent: 13.8,
      tone: "success",
    },
    {
      id: "seg-expansion",
      label: "席位与算力增购",
      value: 102000,
      sharePercent: 14.9,
      deltaPercent: 22.1,
      tone: "warning",
    },
    {
      id: "seg-service",
      label: "实施与技术支持",
      value: 50000,
      sharePercent: 7.3,
      deltaPercent: 4.5,
      tone: "muted",
    },
  ],
  products: [
    {
      id: "prod-workspace",
      name: "智能工作台专业版",
      category: "核心订阅",
      channelId: "direct",
      revenue: 218400,
      units: 412,
      conversionRate: 5.6,
      growthPercent: 21.4,
    },
    {
      id: "prod-private",
      name: "企业私有化集群版",
      category: "企业方案",
      channelId: "enterprise",
      revenue: 176800,
      units: 38,
      conversionRate: 3.4,
      growthPercent: 15.8,
    },
    {
      id: "prod-evals",
      name: "自动化评测套件",
      category: "增值模块",
      channelId: "direct",
      revenue: 93600,
      units: 184,
      conversionRate: 6.2,
      growthPercent: 28.9,
    },
    {
      id: "prod-gateway",
      name: "多模型安全网关",
      category: "基础设施",
      channelId: "partner",
      revenue: 114800,
      units: 142,
      conversionRate: 4.3,
      growthPercent: 11.2,
    },
    {
      id: "prod-audit",
      name: "合规日志审计包",
      category: "安全合规",
      channelId: "referral",
      revenue: 61000,
      units: 98,
      conversionRate: 4.9,
      growthPercent: -1.8,
    },
  ],
  weeklyTrend: [
    { id: "w1", week: "W1", revenue: 98000, previousRevenue: 84000 },
    { id: "w2", week: "W2", revenue: 106500, previousRevenue: 91200 },
    { id: "w3", week: "W3", revenue: 114200, previousRevenue: 97800 },
    { id: "w4", week: "W4", revenue: 118900, previousRevenue: 101500 },
    { id: "w5", week: "W5", revenue: 121600, previousRevenue: 106400 },
    { id: "w6", week: "W6", revenue: 125000, previousRevenue: 109800 },
  ],
};

export interface RawRevenueAnalyticsPayload {
  reportName: string;
  summary: {
    key: string;
    name: string;
    amount: number;
    change: number;
    format: "currency" | "number" | "percent";
  }[];
  sources: { id: string; label: string; total: number; share: number; mom: number }[];
  weeks: { id: string; label: string; current: number; prior: number }[];
}

export const RAW_REVENUE_ANALYTICS_PAYLOAD: RawRevenueAnalyticsPayload = {
  reportName: "云服务营收周报",
  summary: [
    { key: "gmv", name: "周期总营收", amount: 342000, change: 12.6, format: "currency" },
    { key: "active", name: "付费租户", amount: 640, change: 7.4, format: "number" },
    { key: "rate", name: "试用转化率", amount: 5.2, change: 0.6, format: "percent" },
    { key: "arpu", name: "平均客单价", amount: 5340, change: 3.1, format: "currency" },
  ],
  sources: [
    { id: "web", label: "线上官网", total: 204000, share: 59.6, mom: 15.2 },
    { id: "sales", label: "解决方案销售", total: 138000, share: 40.4, mom: 9.1 },
  ],
  weeks: [
    { id: "wk1", label: "第 1 周", current: 78000, prior: 69000 },
    { id: "wk2", label: "第 2 周", current: 84000, prior: 74000 },
    { id: "wk3", label: "第 3 周", current: 88000, prior: 79000 },
    { id: "wk4", label: "第 4 周", current: 92000, prior: 82000 },
  ],
};
