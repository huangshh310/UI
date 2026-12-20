import type { ComponentDoc } from "./registry.types";

export const AGENT_ISSUE_STACK_DOC: ComponentDoc = {
  slug: "agent-issue-stack",
  name: "Agent Issue Stack",
  category: "ai",
  registryName: "agent-issue-stack",
  description:
    "在有限空间中逐项查看智能体发现的问题、相关分支、优先级和处理进度。支持 adapter 适配、加载/空/错误态、受控切换以及堆叠与上下循环两种模式。",
  createdAt: "2026-12-13",
  usage: `import { AgentIssueStack, type AgentIssueStackData } from "@/components/ui/agent-issue-stack";

interface TicketFeed {
  items: { key: string; title: string; severity: "urgent" | "high" | "medium" | "low"; users?: number }[];
}

const toIssues = (feed: TicketFeed): AgentIssueStackData =>
  feed.items.map((item) => ({
    id: item.key,
    title: item.title,
    priority: item.severity,
    users: item.users,
  }));

export function IssueFeedCard({ feed, isLoading, error, refetch }: {
  feed?: TicketFeed;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentIssueStack
      title="巡检问题"
      data={feed}
      adapter={toIssues}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onChange={(issue) => trackIssueViewed(issue.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "问题轮播",
      description: "在堆叠和循环模式之间切换。将指针移入卡片暂停播放，聚焦后可用方向键翻页。",
      file: "agent-issue-stack/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与错误态，标题在非成功态保持可见。",
      file: "agent-issue-stack/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有工单接口",
      description:
        "data 直接接收原始工单列表并经 adapter 转换，演示受控 activeId、formatValue 与 labels 覆盖。",
      file: "agent-issue-stack/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentIssueStackData | TSource",
      defaultValue: "—",
      description: "问题列表或原始数据源；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentIssueStackData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentIssueStackData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空推导。",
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
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "可选可见标题，在加载/空/错误态保持可见。",
    },
    {
      name: "variant",
      type: '"stack" | "cycle"',
      defaultValue: '"stack"',
      description: "堆叠模式显示翻页按钮，循环模式在上下显示相邻问题。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "自动轮播；悬停、聚焦、切到其他标签页或启用减弱动效时暂停。",
    },
    {
      name: "interval",
      type: "number",
      defaultValue: "3200",
      description: "自动切换的间隔毫秒数，最小值为 1200。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"智能体问题"',
      description: "轮播区域的无障碍名称。",
    },
    {
      name: "activeId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前展示问题 id。",
    },
    {
      name: "defaultActiveId",
      type: "string",
      defaultValue: "首项 id",
      description: "非受控的初始展示问题 id。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑计数",
      description: "覆盖影响用户数与代码变更行数的数值格式。",
    },
    {
      name: "labels",
      type: "Partial<AgentIssueStackLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖优先级、导航按钮、处理中与无障碍文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onActiveIdChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "当前问题 id 变化时触发。",
    },
    {
      name: "onChange",
      type: "(issue: AgentIssue, index: number) => void",
      defaultValue: "—",
      description: "手动或自动翻页后返回当前问题对象和从零开始的索引。",
    },
  ],
  accessibility: [
    "聚焦轮播区域后使用方向键切换问题，Home 和 End 分别跳至第一项和最后一项。",
    "仅当前卡片对读屏工具可见，暂停自动播放后播报切换结果；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
