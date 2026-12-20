"use client";

import type { CompactBreakdownItem, CompactBreakdownPeriod } from "@matt-ui/motion";

export const REVENUE_PERIODS: readonly CompactBreakdownPeriod[] = [
  { id: "7d", label: "7天" },
  { id: "30d", label: "30天" },
  { id: "90d", label: "90天" },
];

export const REVENUE_BY_PERIOD: Record<
  string,
  { delta: number; items: readonly CompactBreakdownItem[] }
> = {
  "7d": {
    delta: 12.4,
    items: [
      { id: "direct", label: "直接访问", value: 4480 },
      { id: "organic", label: "自然搜索", value: 3920 },
      { id: "referrals", label: "外部推荐", value: 1180 },
      { id: "social", label: "社交媒体", value: 2340 },
      { id: "email", label: "邮件营销", value: 1670 },
    ],
  },
  "30d": {
    delta: 8.1,
    items: [
      { id: "direct", label: "直接访问", value: 13800 },
      { id: "organic", label: "自然搜索", value: 18400 },
      { id: "referrals", label: "外部推荐", value: 5200 },
      { id: "social", label: "社交媒体", value: 12900 },
      { id: "email", label: "邮件营销", value: 7300 },
    ],
  },
  "90d": {
    delta: -3.2,
    items: [
      { id: "direct", label: "直接访问", value: 36100 },
      { id: "organic", label: "自然搜索", value: 51200 },
      { id: "referrals", label: "外部推荐", value: 16900 },
      { id: "social", label: "社交媒体", value: 38600 },
      { id: "email", label: "邮件营销", value: 21400 },
    ],
  },
};

export const formatCurrency = (v: number) =>
  `¥${new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Math.round(v))}`;
