"use client";

import type { HandoffRelayData, RelayAgent, RelayEvent } from "@matt-ui/ui";
import {
  Database,
  FileText,
  FolderSearch,
  GitPullRequest,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";

const AGENTS: RelayAgent[] = [
  { id: "triage", name: "分诊", role: "路由", model: "Mini 4", doing: "归类工单意图" },
  { id: "researcher", name: "调研", role: "分析", model: "Pro 5", doing: "检索二季度工单" },
  { id: "writer", name: "撰写", role: "执笔", model: "Pro 5", doing: "起草流失归因摘要" },
  { id: "reviewer", name: "审核", role: "审批", model: "Review 5", doing: "核对引用与合规" },
];

const EVENTS: RelayEvent[] = [
  {
    at: 0,
    agent: "triage",
    text: "从客服工单队列启动任务",
    logo: <MessageSquare className="size-3 text-trail-strong" />,
    cost: 0.004,
  },
  { at: 1800, agent: "triage", to: "researcher", text: "判定为深度调研", cost: 0.016 },
  {
    at: 3000,
    agent: "researcher",
    text: "检索二季度工单归档库",
    logo: <Database className="size-3 text-trail-strong" />,
    cost: 0.05,
  },
  {
    at: 3500,
    agent: "researcher",
    text: "命中 214 条流失相关工单",
    logo: <Database className="size-3 text-trail-strong" />,
    cost: 0.04,
  },
  { at: 4100, agent: "researcher", text: "聚类高频流失主题", cost: 0.05 },
  {
    at: 4600,
    agent: "researcher",
    text: "筛选出 6 份核心证据文档",
    logo: <FolderSearch className="size-3 text-success" />,
    cost: 0.03,
  },
  { at: 5100, agent: "researcher", to: "writer", text: "附带 6 份证据来源", cost: 0.02 },
  {
    at: 6400,
    agent: "writer",
    text: "标注工单数据与来源引用",
    logo: <FileText className="size-3 text-commit-fix" />,
    cost: 0.06,
  },
  { at: 7300, agent: "writer", text: "生成第 1 版归因报告草稿", cost: 0.05 },
  { at: 8000, agent: "writer", to: "reviewer", text: "附带第 1 版草稿", cost: 0.01 },
  { at: 9100, agent: "reviewer", text: "交叉核验数据引用", cost: 0.015 },
  {
    at: 9600,
    agent: "reviewer",
    text: "隐私与政策合规扫描通过",
    logo: <ShieldCheck className="size-3 text-info" />,
    cost: 0.015,
  },
  {
    at: 10000,
    agent: "reviewer",
    text: "推送摘要至 #客户洞察 频道",
    logo: <MessageSquare className="size-3 text-commit-release" />,
    cost: 0.005,
  },
  { at: 10500, agent: "reviewer", end: "approved", text: "审核签发完成", cost: 0.005 },
];

export const BASIC_RELAY_DATA: HandoffRelayData = { agents: AGENTS, events: EVENTS };

export const RELEASE_RELAY_DATA: HandoffRelayData = {
  agents: [
    { id: "planner", name: "规划", role: "拆解", model: "Mini 4", tone: "blue" },
    { id: "builder", name: "构建", role: "编译", model: "Code 5", tone: "orange" },
    { id: "guardian", name: "守卫", role: "门禁", model: "Verify 5", tone: "rose" },
  ],
  events: [
    {
      at: 0,
      agent: "planner",
      text: "拉取发布分支变更清单",
      logo: <GitPullRequest className="size-3 text-trail-strong" />,
      cost: 0.006,
    },
    { at: 1600, agent: "planner", to: "builder", text: "移交 3 个待构建包", cost: 0.014 },
    {
      at: 3400,
      agent: "builder",
      text: "完成产物编译与类型检查",
      logo: <Terminal className="size-3 text-commit-fix" />,
      cost: 0.07,
    },
    { at: 4800, agent: "builder", to: "guardian", text: "附带构建产物哈希", cost: 0.02 },
    {
      at: 6200,
      agent: "guardian",
      end: "failed",
      text: "检测到未声明的破坏性导出变更，已中止发布",
      logo: <ShieldAlert className="size-3 text-destructive" />,
      cost: 0.03,
    },
  ],
};

export interface RelayTraceApiResponse {
  runTitle: string;
  participants: { key: string; displayName: string; specialty: string; engine: string }[];
  timeline: {
    offsetMs: number;
    actor: string;
    handoffTo?: string;
    outcome?: "approved" | "failed";
    message: string;
    usd?: number;
  }[];
}

export const RELAY_TRACE_RESPONSE: RelayTraceApiResponse = {
  runTitle: "Incident triage #409",
  participants: [
    { key: "router", displayName: "Router", specialty: "Triage", engine: "Mini 4" },
    { key: "debugger", displayName: "Debugger", specialty: "Logs", engine: "Pro 5" },
    { key: "approver", displayName: "Approver", specialty: "Release", engine: "Review 5" },
  ],
  timeline: [
    {
      offsetMs: 0,
      actor: "router",
      message: "Received latency alert from edge gateway",
      usd: 0.01,
    },
    {
      offsetMs: 1400,
      actor: "router",
      handoffTo: "debugger",
      message: "Routed to DB pool diagnosis",
      usd: 0.02,
    },
    {
      offsetMs: 3600,
      actor: "debugger",
      message: "Isolated idle connection leak in pool v2",
      usd: 0.08,
    },
    {
      offsetMs: 5200,
      actor: "debugger",
      handoffTo: "approver",
      message: "Attached patch PR #812",
      usd: 0.03,
    },
    {
      offsetMs: 6800,
      actor: "approver",
      outcome: "approved",
      message: "Verified canary metrics",
      usd: 0.02,
    },
  ],
};

export const toHandoffRelayData = (res: RelayTraceApiResponse): HandoffRelayData => ({
  agents: res.participants.map((p) => ({
    id: p.key,
    name: p.displayName,
    role: p.specialty,
    model: p.engine,
  })),
  events: res.timeline.map((ev) => ({
    at: ev.offsetMs,
    agent: ev.actor,
    to: ev.handoffTo,
    end: ev.outcome,
    text: ev.message,
    cost: ev.usd,
  })),
});
