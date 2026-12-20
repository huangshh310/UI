/**
 * AgentBranches 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const AGENT_BRANCHES_DOC: ComponentDoc = {
  slug: "agent-branches",
  name: "Agent Branches",
  description:
    "回放一次智能体运行，沿彩色分支查看并行任务、主线等待时间和上下文用量。数据由使用者提供并可经 adapter 转换；支持受控时间、受控播放与高亮分支，以及加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-branches",
  usage: `import { AgentBranches, type AgentBranchesData } from "@/components/ui/agent-branches";

interface TraceResponse {
  durationSec: number;
  nodes: { id: string; label: string; parentId?: string; startSec?: number }[];
  spans: { id: string; nodeId: string; title: string; start: number; end: number; tokens: number }[];
}

const toBranches = (res: TraceResponse): AgentBranchesData => ({
  duration: res.durationSec,
  agents: res.nodes.map((n) => ({ id: n.id, name: n.label, parent: n.parentId, start: n.startSec })),
  tasks: res.spans.map((s) => ({
    id: s.id,
    agent: s.nodeId,
    label: s.title,
    start: s.start,
    end: s.end,
    tokens: s.tokens,
  })),
});

export function TraceTimeline({ trace, isLoading, error, refetch }: {
  trace?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentBranches
      title="资料整理"
      data={trace}
      adapter={toBranches}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onTimeChange={(seconds) => console.info(seconds)}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "并行调研与汇合",
      description:
        "右侧竖线表示当前时刻。暂停后悬停或聚焦名称，查看对应分支与用量。点击可保持高亮。",
      file: "agent-branches/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动轨迹区域的加载骨架、空态与带重试的错误态，标题栏在各状态下保持可见。",
      file: "agent-branches/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有轨迹结构",
      description:
        "data 直接传入后端轨迹响应，adapter 转换为 AgentBranchesData，同时演示英文 labels 覆盖。",
      file: "agent-branches/adapter.tsx",
      directory: false,
    },
    {
      slug: "limits",
      name: "失败重试与上下文超限",
      description: "暂停在运行结束时。虚线边框表示失败，用量条填满后仍显示实际消耗。",
      file: "agent-branches/limits.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentBranchesData | TSource",
      defaultValue: "—",
      description: "分支运行数据，包含 agents、tasks 与可选 duration；缺省或无有效分支时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentBranchesData",
      defaultValue: "—",
      description: "将自有轨迹响应转换为 AgentBranchesData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    { name: "title", type: "ReactNode", defaultValue: '"智能体分支"', description: "运行名称。" },
    {
      name: "window",
      type: "number",
      defaultValue: "单轮的 75%",
      description: "可见时间范围（秒），最多显示一轮。",
    },
    {
      name: "time",
      type: "number",
      defaultValue: "—",
      description: "受控的当前播放位置（秒）。",
    },
    {
      name: "defaultTime",
      type: "number",
      defaultValue: "首次分叉中点",
      description: "非受控模式的初始播放位置（秒）。",
    },
    {
      name: "playing",
      type: "boolean",
      defaultValue: "—",
      description: "受控的播放状态。",
    },
    {
      name: "defaultPlaying",
      type: "boolean",
      defaultValue: "true",
      description: "非受控模式的初始自动播放状态。",
    },
    {
      name: "selectedAgentId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的固定高亮智能体 id。",
    },
    {
      name: "defaultSelectedAgentId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式的初始固定高亮智能体 id。",
    },
    {
      name: "contextLimit",
      type: "number",
      defaultValue: "200000",
      description: "每个智能体的上下文上限（token）。",
    },
    { name: "speed", type: "number", defaultValue: "4", description: "回放倍速。" },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "紧凑 token / 本地数字格式",
      description: "覆盖上下文用量与窗口上限的数值格式。",
    },
    {
      name: "labels",
      type: "Partial<AgentBranchesLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖播放按钮、状态文案、上下文标题、读屏播报及加载 / 空 / 错误文案。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根容器附加样式。" },
    {
      name: "onTimeChange",
      type: "(seconds: number) => void",
      defaultValue: "—",
      description: "播放位置变化时同步当前秒数。",
    },
    {
      name: "onPlayingChange",
      type: "(playing: boolean) => void",
      defaultValue: "—",
      description: "点击播放 / 暂停按钮切换状态时触发。",
    },
    {
      name: "onSelectedAgentChange",
      type: "(agentId: string | null) => void",
      defaultValue: "—",
      description: "固定或取消高亮某个智能体分支时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发；未提供时不渲染重试按钮。",
    },
  ],
  accessibility: [
    "使用 Tab 聚焦分支，回车或空格固定高亮。上一轮的分支不参与键盘导航。",
    "读屏软件可获取各分支的状态、用量和超限信息，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "开启减弱动态效果时默认暂停。宽度小于 560px 时保留分支标记，用量按单列排列。",
  ],
};
