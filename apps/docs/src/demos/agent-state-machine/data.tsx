"use client";

import { Claude } from "@lobehub/icons";
import type {
  AgentStateMachineData,
  MachineAgent,
  MachineState,
  MachineTransition,
} from "@matt-ui/ui";
import { Layers } from "lucide-react";
import { GithubMark, NotionMark, SlackMark } from "../agent-ledger/brand-marks";

export const MACHINE_AGENT: MachineAgent = {
  id: "atlas",
  name: "Atlas",
  model: "Claude Opus 5.5",
  logo: <Claude.Color size={14} />,
};

const github = { name: "GitHub · 代码仓库", logo: <GithubMark /> };
const slack = { name: "Slack · 团队频道", logo: <SlackMark /> };
const notion = { name: "Notion · 操作手册", logo: <NotionMark /> };
const linear = { name: "Linear · 任务", logo: <Layers className="text-info" /> };

const baseStates: MachineState[] = [
  {
    id: "plan",
    label: "规划步骤",
    description: "根据任务描述和已有结果确定下一步操作。",
    tools: [linear, notion],
    color: "oklch(64% 0.2 295)",
    col: 0,
    row: 0,
  },
  {
    id: "memory",
    label: "检索记忆",
    description: "从知识库读取上次排查的记录。",
    tools: [notion],
    color: "oklch(65% 0.16 270)",
    col: 0,
    row: 1,
  },
  {
    id: "tool",
    label: "调用工具",
    description: "查询关联任务，读取变更并提交补丁。",
    tools: [github, linear, slack],
    color: "oklch(65% 0.14 230)",
    col: 1,
    row: 0,
  },
  {
    id: "ask",
    label: "等待确认",
    description: "是否允许把修复提交到预览分支？",
    kind: "waiting",
    tools: [slack],
    col: 1,
    row: 1,
  },
  {
    id: "delegate",
    label: "委派任务",
    tools: [{ name: "Claude · 代码分析", logo: MACHINE_AGENT.logo }, github],
    description: "委派代码助手复现故障，分析调用链。",
    color: "oklch(68% 0.17 60)",
    col: 1,
    row: 2,
  },
  {
    id: "read",
    label: "分析结果",
    description: "检查工具返回的结果是否足以完成任务。",
    tools: [github, notion],
    color: "oklch(68% 0.12 175)",
    col: 2,
    row: 0,
  },
  {
    id: "test",
    label: "运行测试",
    tools: [github],
    description: "在预览分支运行回归用例。",
    color: "oklch(73% 0.16 120)",
    col: 2,
    row: 1,
  },
  {
    id: "fix",
    label: "修复错误",
    tools: [github, linear],
    kind: "error",
    description: "定位测试中未处理的空值并补充边界检查。",
    col: 2,
    row: 2,
  },
  {
    id: "write",
    label: "撰写答复",
    tools: [github, slack],
    description: "汇总变更、测试结果和预览链接。",
    color: "oklch(65% 0.18 345)",
    col: 3,
    row: 0,
  },
  {
    id: "done",
    label: "完成",
    kind: "final",
    description: "答复已发送到任务所在频道。",
    col: 3,
    row: 1,
  },
];

const baseTransitions: MachineTransition[] = [
  { from: "plan", to: "memory", label: "检索记录" },
  { from: "memory", to: "plan", label: "找到笔记" },
  { from: "plan", to: "tool", label: "需要数据" },
  { from: "tool", to: "tool", label: "超时重试", detail: "写入请求超时，检查目标分支后再次提交。" },
  { from: "tool", to: "read", label: "工具返回" },
  { from: "read", to: "plan", label: "信息不足" },
  { from: "plan", to: "ask", label: "需要授权" },
  { from: "ask", to: "tool", label: "已批准" },
  { from: "plan", to: "delegate", label: "拆分任务" },
  { from: "delegate", to: "read", label: "收到分析报告" },
  { from: "read", to: "test", label: "代码有变更" },
  { from: "test", to: "fix", label: "测试失败" },
  { from: "fix", to: "test", label: "补丁已提交" },
  { from: "test", to: "write", label: "测试全部通过" },
  { from: "read", to: "write", label: "已有结论" },
  { from: "write", to: "done", label: "已发送" },
];

export const MACHINE_PLAYBACK_STEPS = [
  "plan",
  "memory",
  "plan",
  "tool",
  "read",
  "plan",
  "delegate",
  "read",
  "plan",
  "ask",
  "tool",
  "tool",
  "read",
  "test",
  "fix",
  "test",
  "write",
  "done",
];

const stepSeconds = [2, 3, 1, 4, 2, 1, 38, 3, 2, 41, 5, 3, 2, 13, 9, 13, 12, 0];

export const MACHINE_FRAMES: AgentStateMachineData[] = MACHINE_PLAYBACK_STEPS.map((current, i) => ({
  current,
  states: baseStates.map((s) => {
    let visits = 0;
    let time = 0;
    for (let j = 0; j <= i; j++) {
      if (MACHINE_PLAYBACK_STEPS[j] === s.id) {
        visits++;
        time += stepSeconds[j]! * 1000;
      }
    }
    return { ...s, visits, time: time || undefined };
  }),
  transitions: baseTransitions.map((t) => ({
    ...t,
    count: MACHINE_PLAYBACK_STEPS.slice(0, i).filter(
      (from, j) => from === t.from && MACHINE_PLAYBACK_STEPS[j + 1] === t.to,
    ).length,
  })),
}));

export const APPROVAL_STATES: MachineState[] = [
  { id: "review", label: "审查发布", time: 125000, visits: 1 },
  {
    id: "wait",
    label: "等待审批",
    kind: "waiting",
    visits: 1,
    time: 12000,
    description: "将本次变更发布到测试环境？",
  },
  { id: "deploy", label: "已发布", kind: "final" },
  { id: "stop", label: "已取消", kind: "error" },
];

export const APPROVAL_TRANSITIONS: MachineTransition[] = [
  { from: "review", to: "wait", label: "检查完成", count: 1 },
  { from: "wait", to: "deploy", label: "批准发布" },
  { from: "wait", to: "stop", label: "取消发布" },
];

export const SAMPLE_MACHINE_DATA: AgentStateMachineData = {
  current: "wait",
  states: APPROVAL_STATES,
  transitions: APPROVAL_TRANSITIONS,
};

export interface WorkflowEngineResponse {
  activeStage: string;
  stages: {
    key: string;
    title: string;
    category?: MachineState["kind"];
    desc?: string;
    hits?: number;
    durationMs?: number;
  }[];
  edges: {
    source: string;
    target: string;
    trigger: string;
    traversals?: number;
    note?: string;
  }[];
}

export const WORKFLOW_ENGINE_RESPONSE: WorkflowEngineResponse = {
  activeStage: "approve",
  stages: [
    {
      key: "plan",
      title: "Plan",
      hits: 2,
      durationMs: 4200,
      desc: "Break down rollout checklist.",
    },
    {
      key: "verify",
      title: "Verify",
      hits: 2,
      durationMs: 18500,
      desc: "Run canary health checks.",
    },
    {
      key: "approve",
      title: "Approval",
      category: "waiting",
      hits: 1,
      durationMs: 9000,
      desc: "Promote v2.14 from 10% canary to production?",
    },
    { key: "shipped", title: "Shipped", category: "final" },
  ],
  edges: [
    { source: "plan", target: "verify", trigger: "Run checks", traversals: 2 },
    {
      source: "verify",
      target: "verify",
      trigger: "Retry flake",
      traversals: 1,
      note: "Transient timeout on staging smoke test.",
    },
    { source: "verify", target: "approve", trigger: "Checks passed", traversals: 1 },
    { source: "approve", target: "shipped", trigger: "Promote" },
  ],
};

export const toAgentStateMachineData = (res: WorkflowEngineResponse): AgentStateMachineData => ({
  current: res.activeStage,
  states: res.stages.map((stage) => ({
    id: stage.key,
    label: stage.title,
    kind: stage.category,
    description: stage.desc,
    visits: stage.hits,
    time: stage.durationMs,
  })),
  transitions: res.edges.map((edge) => ({
    from: edge.source,
    to: edge.target,
    label: edge.trigger,
    count: edge.traversals,
    detail: edge.note,
  })),
});
