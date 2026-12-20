import type { ComponentDoc } from "./registry.types";

export const TOOL_CALLS_NETWORK_DOC: ComponentDoc = {
  slug: "tool-calls-network",
  name: "Tool Calls Network",
  category: "ai",
  registryName: "tool-calls-network",
  createdAt: "2026-12-20",
  description:
    "开发者工具风格的 LLM 与工具调用网络瀑布流检查器。调用记录由使用者提供并可经 adapter 从链路追踪数据转换，支持类型筛选（可受控）、关键词搜索、列排序、请求 / 响应 / 耗时 / 重试详情抽屉、失败调用重新发起回调与加载 / 空 / 错误状态。",
  usage: `import { ToolCallsNetwork, type ToolCallsNetworkData } from "@/components/ui/tool-calls-network";

// 链路追踪后端返回的原始 span，字段命名由你的后端决定
interface TraceSpan {
  id: string;
  op: string;
  service: string;
  startMs: number;
  endMs?: number;
  ok: boolean;
}

const toNetwork = (spans: TraceSpan[]): ToolCallsNetworkData => ({
  calls: spans.map((span) => ({
    id: span.id,
    name: span.op,
    kind: span.op.startsWith("gpt") ? "llm" : "tool",
    status: span.endMs === undefined ? "running" : span.ok ? "done" : "failed",
    agent: span.service,
    start: span.startMs,
    end: span.endMs,
  })),
});

export function RunInspector({ spans, isLoading, error, refetch, redispatch }: {
  spans?: TraceSpan[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  redispatch: (callId: string) => void;
}) {
  return (
    <ToolCallsNetwork
      title="调用网络"
      live
      data={spans}
      adapter={toNetwork}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRetryCall={(call) => redispatch(call.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 筛选、排序与失败调用重新发起",
      description:
        "按全部 / LLM / 工具 / 错误 / 重试筛选，点击任意行展开请求、响应、分阶段耗时与重试记录；失败调用的「重新发起」只触发 onRetryCall。",
      file: "tool-calls-network/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动调用区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "tool-calls-network/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入链路追踪 span",
      description:
        "data 直接传入链路追踪 span，adapter 转换为 ToolCallsNetworkData；同时演示受控 filter 与英文 labels。",
      file: "tool-calls-network/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 实时监控网络面板",
      description: "Classic 样式展示进行中的工具调用与实时（Live）状态标识。",
      file: "tool-calls-network/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ToolCallsNetworkData | TSource",
      defaultValue: "—",
      description: "调用数据：calls 调用记录，可选 agents 智能体元数据；缺省或无调用时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ToolCallsNetworkData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ToolCallsNetworkData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时无调用为 empty，否则为 success。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      description: "顶部标题，提供时渲染标题栏（非成功态保持可见）。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "最晚结束时间",
      description: "当前时间基准（ms），用于计算运行中调用的耗时。",
    },
    { name: "live", type: "boolean", defaultValue: "false", description: "显示实时徽标。" },
    {
      name: "openId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的详情抽屉调用 id；null 为关闭。",
    },
    {
      name: "defaultOpenId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始详情调用 id。",
    },
    {
      name: "filter",
      type: '"all" | "llm" | "tool" | "errors" | "retries"',
      defaultValue: "—",
      description: "受控的类型筛选。",
    },
    {
      name: "defaultFilter",
      type: "NetworkFilterKey",
      defaultValue: '"all"',
      description: "非受控的初始类型筛选。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / 两位小数秒",
      description: "覆盖全部耗时格式化。",
    },
    {
      name: "labels",
      type: "Partial<ToolCallsNetworkLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖筛选、搜索、列名、汇总、详情抽屉与状态文案。",
    },
    {
      name: "onOpenChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "打开或关闭详情抽屉时触发。",
    },
    {
      name: "onFilterChange",
      type: "(filter: NetworkFilterKey) => void",
      defaultValue: "—",
      description: "切换类型筛选时触发。",
    },
    {
      name: "onRetryCall",
      type: "(call: NetworkCall) => void",
      defaultValue: "—",
      description: "提供时失败调用的详情抽屉渲染「重新发起」按钮；未提供时不渲染。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时数据错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "顶部类型筛选采用原生 fieldset / radio 组合，实时状态徽标使用 <output> 语义元素。",
    "调用列表与载荷代码块均可键盘聚焦滚动，调用行以 aria-expanded 暴露详情展开状态。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报；瀑布条动画遵循 prefers-reduced-motion。",
  ],
};
