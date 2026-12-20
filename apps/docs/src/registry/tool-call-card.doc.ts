import type { ComponentDoc } from "./registry.types";

export const TOOL_CALL_CARD_DOC: ComponentDoc = {
  slug: "tool-call-card",
  name: "Tool Call Card",
  category: "ai",
  registryName: "tool-call-card",
  createdAt: "2026-12-20",
  description:
    "可折叠的工具调用卡片与调用分组容器。调用记录由使用者提供并可经 adapter 从运行时事件转换，展示执行状态、实时耗时、入参 / 结果 JSON 载荷，失败调用自动展开并通过 onRetryCall 交由使用者重试，支持加载 / 空 / 错误状态。",
  usage: `import { ToolCallCard, ToolCallGroup, type ToolCallCardData } from "@/components/ui/tool-call-card";

// 运行时推送的原始事件结构，字段命名由你的后端决定
interface ToolEvent {
  tool: string;
  phase: "started" | "completed" | "failed";
  input: Record<string, unknown>;
  output?: unknown;
  message?: string;
  latencyMs?: number;
}

const toCall = (event: ToolEvent): ToolCallCardData => ({
  name: event.tool,
  state: event.phase === "failed" ? "error" : event.phase === "started" ? "running" : "success",
  args: event.input,
  result: event.output,
  failure: event.message,
  duration: event.latencyMs,
});

export function ToolTrace({ events, isLoading, error, refetch, redispatch }: {
  events: ToolEvent[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  redispatch: (name: string) => void;
}) {
  if (isLoading || error) {
    return <ToolCallCard status={isLoading ? "loading" : "error"} error={error} onRetry={refetch} />;
  }
  return (
    <ToolCallGroup defaultOpen>
      {events.map((event) => (
        <ToolCallCard
          key={event.tool}
          data={event}
          adapter={toCall}
          onRetryCall={(call) => redispatch(call.name)}
        />
      ))}
    </ToolCallGroup>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 分组折叠与失败重试",
      description:
        "ToolCallGroup 汇总成功与失败调用；失败卡片默认展开错误信息，重试按钮只触发 onRetryCall，由使用者替换为重试后的调用记录。",
      file: "tool-call-card/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动卡片的加载骨架、空态与带重试的错误态（与调用自身的 state 相互独立）。",
      file: "tool-call-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入运行时事件",
      description:
        "data 直接传入智能体运行时事件，adapter 转换为 ToolCallCardData；分组按转换后的数据汇总，并演示英文 labels。",
      file: "tool-call-card/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 托盘分组与运行中状态",
      description: "Classic 外观，展示运行中（running）与已展开结果的组合视图。",
      file: "tool-call-card/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ToolCallCardData | TSource",
      defaultValue: "—",
      description:
        "调用记录：name、state（running / success / error），可选 summary、args、result、failure、startedAt、duration；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ToolCallCardData",
      defaultValue: "—",
      description: "把自有事件结构转换为 ToolCallCardData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description:
        "数据加载状态；省略时有 data 为 success，否则为 empty。与调用自身的 state 无关。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "数据错误态展示的错误信息。",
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
    { name: "icon", type: "ReactNode", defaultValue: "扳手图标", description: "卡片头部图标。" },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控的展开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "按 openOnError 推导",
      description: "非受控的初始展开状态。",
    },
    {
      name: "openOnError",
      type: "boolean",
      defaultValue: "true",
      description: "未指定 defaultOpen 时，失败调用是否默认展开。",
    },
    {
      name: "maxCodeHeight",
      type: "number",
      defaultValue: "220",
      description: "折叠状态下长载荷的最大高度（px）。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面；ToolCallGroup 同样支持。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / 一位小数秒",
      description: "覆盖耗时格式化；ToolCallGroup 同样支持。",
    },
    {
      name: "labels",
      type: "Partial<ToolCallCardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖运行中、失败、等待结果、区块标题、复制、展开收起、重试与状态文案。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开状态变化时触发；ToolCallGroup 同样支持。",
    },
    {
      name: "onRetryCall",
      type: "(call: ToolCallCardData) => void",
      defaultValue: "—",
      description: "提供时失败调用渲染重试按钮，点击回调当前调用记录；未提供时不渲染。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时数据错误态渲染重试按钮。",
    },
    {
      name: "ToolCallGroup.duration",
      type: "number",
      defaultValue: "子卡片耗时之和",
      description: "分组总耗时（ms）。",
    },
    {
      name: "ToolCallGroup.labels",
      type: "Partial<ToolCallGroupLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖分组标题 title(count)、运行中标题与失败数量 failed(count)。",
    },
  ],
  accessibility: [
    "折叠头部采用原生 button 并暴露 aria-expanded / aria-controls；长载荷通过「展开全部」按钮完整呈现，读屏读取未着色的完整文本。",
    "复制按钮带可覆盖的无障碍名称，复制成功后切换为「已复制」。",
    "数据加载态标记 aria-busy 并提供读屏文案，数据错误态以 role=alert 播报；转圈动画遵循 prefers-reduced-motion。",
  ],
};
