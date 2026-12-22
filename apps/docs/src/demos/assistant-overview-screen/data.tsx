import type { AssistantOverviewScreenData } from "@matt-ui/ui";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const ASSISTANT_OVERVIEW_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const ASSISTANT_OVERVIEW_SAMPLE_DATA: AssistantOverviewScreenData = {
  title: "助手工作台总览",
  subtitle: "追踪日常对话活跃度、额度消耗、近期会话与 AI 生成产物。",
  periodLabel: "2026 年 12 月 · 近 14 天",
  quickPromptPlaceholder: "直接发起新对话，例如：汇总本周交付的接口变更…",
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
    label: "月度额度与 Token 使用率",
    used: 1560000,
    limit: 2000000,
    unit: "Tokens",
    resetText: "将于 2027-01-01 自动重置",
    breakdown: [
      { id: "chat-token", label: "标准对话 Token", used: 980000, limit: 1200000 },
      { id: "reason-token", label: "深度推理 Token", used: 420000, limit: 550000 },
      { id: "sandbox-runs", label: "代码沙箱调用", used: 160, limit: 250, unit: "次" },
    ],
  },
  recentChats: [
    {
      id: "chat-q4-kpi",
      title: "Q4 留存指标波动归因与实验复盘",
      summary: "已对比 11 月新客队列数据，定位到引导流程第三步流失上升。",
      project: "增长分析",
      messageCount: 18,
      updatedAt: "12 分钟前",
      pinned: true,
    },
    {
      id: "chat-billing-idempotency",
      title: "账单回调幂等键重构方案",
      summary: "输出了数据库唯一索引迁移脚本与异常重试状态机图。",
      project: "核心研发",
      messageCount: 11,
      updatedAt: "2 小时前",
    },
    {
      id: "chat-design-tokens",
      title: "暗色主题次级表面对比度核验",
      summary: "核对了 24 组前景与背景配对，全部满足 4.5:1 以上要求。",
      project: "设计系统",
      messageCount: 9,
      updatedAt: "昨天 18:40",
    },
    {
      id: "chat-onboarding-copy",
      title: "新成员入职操作手册精简版",
      summary: "合并旧版 4 篇长文档，压缩为可执行的 10 步检查清单。",
      project: "团队协作",
      messageCount: 6,
      updatedAt: "2 天前",
    },
  ],
  generatedFiles: [
    {
      id: "file-q4-report",
      name: "q4-retention-analysis.md",
      kind: "doc",
      size: "42 KB",
      createdAt: "今天 10:15",
      sourceChat: "Q4 留存指标波动归因与实验复盘",
    },
    {
      id: "file-idempotency-sql",
      name: "0042_billing_idempotency.sql",
      kind: "code",
      size: "6.4 KB",
      createdAt: "今天 08:50",
      sourceChat: "账单回调幂等键重构方案",
    },
    {
      id: "file-compute-budget",
      name: "q1-compute-forecast.xlsx",
      kind: "sheet",
      size: "128 KB",
      createdAt: "昨天 16:20",
      sourceChat: "下季度模型分流预算测算",
    },
    {
      id: "file-review-deck",
      name: "architecture-review-2026q4.pptx",
      kind: "slide",
      size: "2.1 MB",
      createdAt: "3 天前",
      sourceChat: "年度架构评审汇报提纲",
    },
  ],
  monthlyComparisons: [
    { id: "cmp-chats", label: "累计对话次数", current: 412, previous: 318, unit: "次" },
    { id: "cmp-files", label: "AI 生成交付文件", current: 64, previous: 47, unit: "份" },
    {
      id: "cmp-latency",
      label: "平均首字响应耗时",
      current: 680,
      previous: 840,
      unit: "ms",
      higherIsBetter: false,
    },
    { id: "cmp-tokens", label: "有效上下文复用率", current: 74, previous: 58, unit: "%" },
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
