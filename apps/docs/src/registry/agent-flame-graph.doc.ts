import type { ComponentDoc } from "./registry.types";

export const AGENT_FLAME_GRAPH_DOC: ComponentDoc = {
  slug: "agent-flame-graph",
  name: "Agent Flame Graph",
  category: "ai",
  registryName: "agent-flame-graph",
  description:
    "用火焰图查看使用者提供的多智能体调用栈（可经 adapter 从自有追踪数据转换）。块宽表示耗时、Token 用量或费用，点击任一调用可放大该分支；支持加载 / 空 / 错误状态与失败调用重试回调。",
  createdAt: "2026-12-13",
  usage: `import { AgentFlameGraph, type FlameNode } from "@/components/ui/agent-flame-graph";

// 链路追踪接口返回的原始结构，字段命名由你的服务决定
interface TraceSpan {
  span_id: string;
  operation: string;
  type: "agent" | "llm" | "tool";
  offset_ms: number;
  duration_ms: number;
  error?: string;
  spans?: TraceSpan[];
}

const toFlameNode = (span: TraceSpan): FlameNode => ({
  id: span.span_id,
  name: span.operation,
  kind: span.type,
  start: span.offset_ms,
  end: span.offset_ms + span.duration_ms,
  status: span.error ? "failed" : "done",
  error: span.error,
  children: span.spans?.map(toFlameNode),
});

export function RunTrace({ trace, isLoading, error, refetch, retrySpan }: {
  trace?: TraceSpan;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  retrySpan: (id: string) => void;
}) {
  return (
    <AgentFlameGraph
      title="更新文档"
      data={trace}
      adapter={toFlameNode}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRetryNode={(node) => retrySpan(node.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "版本发布调用栈",
      description:
        "切换指标查看各环节的占比，搜索 github 定位相关调用。点击开发助手放大分支。悬停红色调用块可查看错误，重试经 onRetryNode 交给示例更新数据。",
      file: "agent-flame-graph/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动火焰图区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "agent-flame-graph/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入链路追踪 span 与受控指标",
      description:
        "data 直接传入追踪服务的 span 树，adapter 转换为 FlameNode；同时演示受控 metric、onRetryNode、formatValue 与英文 labels。",
      file: "agent-flame-graph/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "FlameNode | TSource",
      defaultValue: "—",
      description:
        "调用树根节点：每项需要唯一 id、name、kind（agent | llm | tool）与相对毫秒数 start，可提供 end、status、tokens、cost、model、tool、detail、error、icon、color 与 children；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => FlameNode",
      defaultValue: "—",
      description: "把自有接口数据转换为 FlameNode；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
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
      defaultValue: "labels.title",
      description: "卡片标题。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "自动计时",
      description: "相对毫秒数，控制运行中调用的进度。",
    },
    {
      name: "startedAt",
      type: "number",
      defaultValue: "—",
      description: "开始时间戳；未传 now 时用它驱动内部时钟。",
    },
    {
      name: "metric",
      type: "FlameMetric",
      defaultValue: "—",
      description: "受控的块宽指标：time、tokens 或 cost。",
    },
    {
      name: "defaultMetric",
      type: "FlameMetric",
      defaultValue: '"time"',
      description: "非受控的初始指标。",
    },
    {
      name: "zoomId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的放大节点标识，null 显示整次运行。",
    },
    {
      name: "defaultZoomId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始放大节点。",
    },
    {
      name: "query",
      type: "string",
      defaultValue: "—",
      description: "受控搜索词：匹配名称、模型、工具和详情，智能体仅匹配名称。",
    },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控的初始搜索词。",
    },
    {
      name: "formatValue",
      type: "(value: number, metric: FlameMetric) => string",
      defaultValue: "内置时长 / K·M / 美元",
      description: "覆盖耗时、Token 与费用在刻度、汇总、调用块和详情中的格式。",
    },
    {
      name: "labels",
      type: "Partial<AgentFlameGraphLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案（标题、路径起点、指标、调用类型、状态、搜索、重试与状态文案等）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根元素附加样式。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onMetricChange",
      type: "(metric: FlameMetric) => void",
      defaultValue: "—",
      description: "切换指标时触发。",
    },
    {
      name: "onZoomChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "放大或返回时触发。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索词变化时触发。",
    },
    {
      name: "onRetryNode",
      type: "(node: FlameNode) => void",
      defaultValue: "—",
      description:
        "提供时失败调用显示重试按钮并响应 R 键，由调用方更新数据；未提供时不渲染重试入口。",
    },
  ],
  accessibility: [
    "左右方向键在同一行移动，上下方向键前往父级和首个子级，Home 回到当前分支。",
    "回车或空格放大或返回，Esc 和退格键返回上一级。失败调用按 R 重试，Tab 进入详情中的重试按钮。",
    "用方向键切换指标。搜索匹配数量和占比通过实时区域播报。开启减弱动态效果后示例展示完整运行。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报，标题栏在各状态下保持可见。",
  ],
};
