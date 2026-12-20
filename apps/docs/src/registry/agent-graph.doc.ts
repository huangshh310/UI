import type { ComponentDoc } from "./registry.types";

export const AGENT_GRAPH_DOC: ComponentDoc = {
  slug: "agent-graph",
  name: "Agent Graph",
  registryName: "agent-graph",
  category: "ai",
  description:
    "查看智能体之间的协作和工具调用。通过 data 与 adapter 接入自有拓扑数据，支持加载、空、错误态，沿连线追踪请求与响应并选择节点查看近期记录与费用。",
  createdAt: "2026-12-13",
  usage: `import { AgentGraph, type AgentGraphData } from "@/components/ui/agent-graph";

interface TraceResponse {
  actors: { id: string; name: string; role: "agent" | "tool" | "user"; spend?: number }[];
  spans: { id: string; src: string; dst: string; at: number; op?: string }[];
}

const toGraphData = (res: TraceResponse): AgentGraphData => ({
  nodes: res.actors.map((a) => ({ id: a.id, name: a.name, kind: a.role, cost: a.spend })),
  calls: res.spans.map((s) => ({ id: s.id, from: s.src, to: s.dst, at: s.at, label: s.op })),
});

export function TraceGraph({ response, isLoading, error, refetch }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentGraph
      title="智能体关系图"
      data={response}
      adapter={toGraphData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelect={(node) => inspectNode(node?.id ?? null)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价页上线协作",
      description:
        "悬停或聚焦节点高亮直接连接，点击查看最近四次调用。示例用本地数据模拟调用、响应、失败与等待确认。",
      file: "agent-graph/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动绘图区的加载骨架、空态与带重试的错误态，顶部标题栏始终可见。",
      file: "agent-graph/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有追踪数据",
      description:
        "经 adapter 将追踪接口结构转换为 AgentGraphData，并演示受控 selected、formatValue 与 labels 覆盖。",
      file: "agent-graph/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentGraphData | TSource",
      defaultValue: "—",
      description:
        "关系图数据（包含 nodes、可选 calls 与 edges）或原始数据源；缺省或无节点时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentGraphData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentGraphData。",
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
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体关系图"',
      description: "顶部栏标题，在非成功态保持可见。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "自适应",
      description: "绘图区高度（像素）；宽度小于 520px 时自动使用纵向布局。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "当前毫秒时间戳；省略时每秒刷新。",
    },
    {
      name: "heatWindow",
      type: "number",
      defaultValue: "20000",
      description: "连线热度统计窗口（毫秒）；顶部调用次数固定统计近一分钟。",
    },
    {
      name: "selected",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前选中节点 id。",
    },
    {
      name: "defaultSelected",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中节点 id。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "两位小数金额",
      description: "覆盖总费用与节点费用的格式化。",
    },
    {
      name: "labels",
      type: "Partial<AgentGraphLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部状态、图例、统计与无障碍文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onSelectedChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中节点 id 变化时触发。",
    },
    {
      name: "onSelect",
      type: "(node: GraphNode | null) => void",
      defaultValue: "—",
      description: "选中节点时返回节点对象，关闭时返回 null。",
    },
  ],
  accessibility: [
    "Tab 聚焦节点，回车或空格查看详情，Esc 关闭并把焦点归还到对应节点。",
    "读屏列表提供每个节点的状态、调用对象、次数与费用；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "减弱动态效果时隐藏连线脉冲动画。",
  ],
};
