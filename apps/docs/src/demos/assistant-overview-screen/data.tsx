import type { AssistantOverviewScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const ASSISTANT_OVERVIEW_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const ASSISTANT_OVERVIEW_SAMPLE_DATA: AssistantOverviewScreenData = {
  title: "Nova Studio",
  periodLabel: "2月 – 11月",
  quickPromptPlaceholder: "帮我构思方案、分析数据或 @ 引用工作区文档…",
  quickModes: [
    { id: "chat", label: "快速问答" },
    { id: "research", label: "深度调研" },
    { id: "code", label: "代码审查" },
  ],
  dailyActivity: [
    { date: "2026-12-09", label: "12/09", count: 12, tokens: 28400 },
    { date: "2026-12-10", label: "12/10", count: 19, tokens: 46200 },
    { date: "2026-12-11", label: "12/11", count: 8, tokens: 18900 },
    { date: "2026-12-12", label: "12/12", count: 27, tokens: 71500 },
    { date: "2026-12-13", label: "12/13", count: 31, tokens: 84200 },
    { date: "2026-12-14", label: "12/14", count: 15, tokens: 34800 },
    { date: "2026-12-15", label: "12/15", count: 22, tokens: 55100 },
    { date: "2026-12-16", label: "12/16", count: 36, tokens: 96400 },
    { date: "2026-12-17", label: "12/17", count: 29, tokens: 79300 },
    { date: "2026-12-18", label: "12/18", count: 18, tokens: 43900 },
    { date: "2026-12-19", label: "12/19", count: 41, tokens: 112000 },
    { date: "2026-12-20", label: "12/20", count: 24, tokens: 61800 },
    { date: "2026-12-21", label: "12/21", count: 33, tokens: 88500 },
    { date: "2026-12-22", label: "12/22", count: 38, tokens: 103400 },
  ],
  quota: {
    label: "额度使用",
    used: 1284,
    limit: 2000,
    unit: "额度",
    resetText: "1月1日重置",
  },
  recentChats: [
    {
      id: "chat-q4-kpi",
      title: "Q4 留存指标波动归因与实验复盘",
      project: "增长分析",
      messageCount: 18,
      updatedAt: "2 小时前",
      pinned: true,
    },
    {
      id: "chat-billing-idempotency",
      title: "账单回调幂等键重构方案",
      project: "核心研发",
      messageCount: 11,
      updatedAt: "昨天",
    },
    {
      id: "chat-design-tokens",
      title: "暗色主题次级表面对比度核验",
      project: "设计系统",
      messageCount: 9,
      updatedAt: "3 天前",
    },
    {
      id: "chat-onboarding-copy",
      title: "新成员入职操作手册精简版",
      project: "团队协作",
      messageCount: 6,
      updatedAt: "4 天前",
    },
  ],
  generatedFiles: [
    {
      id: "file-q4-report",
      name: "q4-retention-analysis.md",
      kind: "doc",
      size: "42 KB",
      createdAt: "1 小时前",
    },
    {
      id: "file-compute-budget",
      name: "budget-by-channel.csv",
      kind: "sheet",
      size: "128 KB",
      createdAt: "昨天",
    },
    {
      id: "file-pricing-sheet",
      name: "competitor-pricing.csv",
      kind: "sheet",
      size: "64 KB",
      createdAt: "周二",
    },
    {
      id: "file-review-deck",
      name: "architecture-review-2026q4.pptx",
      kind: "slide",
      size: "2.1 MB",
      createdAt: "3 天前",
    },
  ],
  monthlyComparisons: [
    { id: "cmp-chats", label: "对话", current: 36, previous: 24 },
    { id: "cmp-files", label: "生成文件", current: 14, previous: 17 },
  ],
};

export interface RawWorkspaceTelemetry {
  heading: string;
  window: string;
  days: { iso: string; short: string; runs: number; tokenUsed: number }[];
  budget: { consumed: number; total: number; renewNote: string };
  threads: { id: string; subject: string; topic: string; turns: number; ago: string }[];
  outputs: {
    id: string;
    filename: string;
    ext: "doc" | "code" | "sheet";
    bytes: string;
    time: string;
  }[];
  kpis: { key: string; name: string; thisMonth: number; lastMonth: number; suffix?: string }[];
}

export const RAW_WORKSPACE_TELEMETRY: RawWorkspaceTelemetry = {
  heading: "Atlas 智能体月度运行看板",
  window: "近 5 个工作日",
  days: [
    { iso: "2026-12-18", short: "12/18", runs: 16, tokenUsed: 38000 },
    { iso: "2026-12-19", short: "12/19", runs: 24, tokenUsed: 59000 },
    { iso: "2026-12-20", short: "12/20", runs: 19, tokenUsed: 44000 },
    { iso: "2026-12-21", short: "12/21", runs: 32, tokenUsed: 81000 },
    { iso: "2026-12-22", short: "12/22", runs: 28, tokenUsed: 72000 },
  ],
  budget: { consumed: 640000, total: 1000000, renewNote: "下月 1 日刷新额度" },
  threads: [
    { id: "th-1", subject: "搜索召回率压测诊断", topic: "检索服务", turns: 14, ago: "30 分钟前" },
    { id: "th-2", subject: "数据仓库分层治理建议", topic: "数据平台", turns: 8, ago: "昨天" },
  ],
  outputs: [
    {
      id: "out-1",
      filename: "recall-benchmark.py",
      ext: "code",
      bytes: "11 KB",
      time: "今天 09:10",
    },
    {
      id: "out-2",
      filename: "warehouse-layers.md",
      ext: "doc",
      bytes: "24 KB",
      time: "昨天 17:05",
    },
  ],
  kpis: [
    { key: "k1", name: "任务完成总数", thisMonth: 228, lastMonth: 175, suffix: "次" },
    { key: "k2", name: "生成产物数", thisMonth: 39, lastMonth: 28, suffix: "份" },
  ],
};
