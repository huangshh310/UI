import type { AgentUsageScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_USAGE_SAMPLE_DATA: AgentUsageScreenData = {
  title: "智能体费用与预算监测",
  subtitle: "监控当前账期消耗速率、月末费用预测落点以及按项目与模型维度的成本分摊。",
  billingCycleLabel: "2026 年 4 月账期",
  currencySymbol: "$",
  budget: {
    monthlyLimit: 1200,
    currentSpend: 764.8,
    projectedSpend: 1348.5,
    elapsedDays: 17,
    totalDays: 30,
  },
  dailySeries: [
    { id: "d01", dateLabel: "04-01", dailySpend: 38.2, cumulativeSpend: 38.2 },
    { id: "d04", dateLabel: "04-04", dailySpend: 44.5, cumulativeSpend: 168.4 },
    { id: "d07", dateLabel: "04-07", dailySpend: 41.8, cumulativeSpend: 294.6 },
    { id: "d10", dateLabel: "04-10", dailySpend: 49.4, cumulativeSpend: 438.2 },
    { id: "d13", dateLabel: "04-13", dailySpend: 46.9, cumulativeSpend: 579.1 },
    { id: "d17", dateLabel: "04-17", dailySpend: 51.3, cumulativeSpend: 764.8 },
    { id: "d22", dateLabel: "04-22", dailySpend: 44.9, cumulativeSpend: 989.3, isProjected: true },
    { id: "d26", dateLabel: "04-26", dailySpend: 44.9, cumulativeSpend: 1168.9, isProjected: true },
    { id: "d30", dateLabel: "04-30", dailySpend: 44.9, cumulativeSpend: 1348.5, isProjected: true },
  ],
  byProject: [
    {
      id: "proj-incident",
      name: "生产故障自动排障",
      meta: "SRE 值班平台",
      tone: "primary",
      runs: 6420,
      spend: 332.6,
      sharePercent: 43.5,
    },
    {
      id: "proj-review",
      name: "代码变更智能评审",
      meta: "研发效能组",
      tone: "success",
      runs: 5180,
      spend: 214.2,
      sharePercent: 28.0,
    },
    {
      id: "proj-support",
      name: "客户工单分诊路由",
      meta: "技术支持中心",
      tone: "warning",
      runs: 4860,
      spend: 138.4,
      sharePercent: 18.1,
    },
    {
      id: "proj-docs",
      name: "知识库摘要与检索",
      meta: "文档工程团队",
      tone: "info",
      runs: 2940,
      spend: 79.6,
      sharePercent: 10.4,
    },
  ],
  byModel: [
    {
      id: "nova-4",
      name: "Nova-4",
      meta: "旗舰通用推理",
      tone: "primary",
      runs: 7820,
      spend: 442.8,
      sharePercent: 57.9,
    },
    {
      id: "atlas-reason",
      name: "Atlas-Reason",
      meta: "长链路根因诊断",
      tone: "warning",
      runs: 2640,
      spend: 184.5,
      sharePercent: 24.1,
    },
    {
      id: "nova-mini",
      name: "Nova-Mini",
      meta: "高速轻量路由与分类",
      tone: "success",
      runs: 6980,
      spend: 108.9,
      sharePercent: 14.2,
    },
    {
      id: "pulse-embed",
      name: "Pulse-Embed",
      meta: "向量索引与检索",
      tone: "info",
      runs: 1960,
      spend: 28.6,
      sharePercent: 3.8,
    },
  ],
};

export interface RawBillingLedgerPayload {
  title: string;
  month: string;
  capUsd: number;
  spentUsd: number;
  forecastUsd: number;
  elapsed: number;
  monthDays: number;
  timeline: { key: string; label: string; dayCost: number; accCost: number; future?: boolean }[];
  projects: {
    key: string;
    title: string;
    owner: string;
    count: number;
    usd: number;
    pct: number;
  }[];
  models: {
    key: string;
    codename: string;
    tier: string;
    count: number;
    usd: number;
    pct: number;
  }[];
}

export const RAW_BILLING_LEDGER_PAYLOAD: RawBillingLedgerPayload = {
  title: "研发沙箱环境 · 月度费用监测",
  month: "2026 年 4 月",
  capUsd: 800,
  spentUsd: 312.4,
  forecastUsd: 588.0,
  elapsed: 16,
  monthDays: 30,
  timeline: [
    { key: "t1", label: "04-01", dayCost: 18.4, accCost: 18.4 },
    { key: "t8", label: "04-08", dayCost: 20.1, accCost: 156.2 },
    { key: "t16", label: "04-16", dayCost: 19.8, accCost: 312.4 },
    { key: "t30", label: "04-30", dayCost: 19.7, accCost: 588.0, future: true },
  ],
  projects: [
    {
      key: "p-ci",
      title: "单测自动修复",
      owner: "平台工程组",
      count: 1840,
      usd: 198.2,
      pct: 63.4,
    },
    {
      key: "p-doc",
      title: "变更日志汇总",
      owner: "交付工程组",
      count: 1210,
      usd: 114.2,
      pct: 36.6,
    },
  ],
  models: [
    {
      key: "nova-4",
      codename: "Nova-4",
      tier: "旗舰通用推理",
      count: 1420,
      usd: 226.8,
      pct: 72.6,
    },
    {
      key: "nova-mini",
      codename: "Nova-Mini",
      tier: "低延迟轻量路由",
      count: 1630,
      usd: 85.6,
      pct: 27.4,
    },
  ],
};
