/**
 * ContextRing 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_RING_DOC: ComponentDoc = {
  slug: "context-ring",
  name: "ContextRing",
  description:
    "上下文窗口用量的微型环形表盘：数据由使用者提供并可经 adapter 从自有接口转换，弧线按水位着色，可选配速刻度与明细浮层，支持加载 / 空 / 错误状态与压缩回调。",
  category: "ai",
  registryName: "context-ring",
  usage: `import { ContextRing, type ContextRingData } from "@/components/ui/context-ring";

interface TelemetryResponse {
  promptTokens: number;
  completionTokens: number;
  contextWindow: number;
  paceRatio: number;
}

const toRingData = (res: TelemetryResponse): ContextRingData => ({
  used: res.promptTokens + res.completionTokens,
  max: res.contextWindow,
  paceAt: res.paceRatio,
});

export function SessionRing({ response, isLoading, error, refetch, compact }: {
  response?: TelemetryResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  compact: (data: ContextRingData) => void;
}) {
  return (
    <ContextRing
      data={response}
      adapter={toRingData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onCompact={compact}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "context-ring-basic",
      name: "用量水位",
      description: "同一个窗口从 31% 填到 95% 的三档着色，以及无数据时的空环。",
      file: "context-ring/basic.tsx",
    },
    {
      slug: "context-ring-interactive",
      name: "交互调参",
      description: "拖动滑块调整用量与配速刻度，观察弧线过渡、水位着色与超前/落后提示。",
      file: "context-ring/interactive.tsx",
    },
    {
      slug: "context-ring-states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动表盘与浮层数据区的骨架、空态与带重试的错误态。",
      file: "context-ring/states.tsx",
    },
    {
      slug: "context-ring-adapter",
      name: "Adapter · 接入自有监控结构",
      description: "直接传入后端监控响应，通过 adapter、formatValue 与 labels 定制展示。",
      file: "context-ring/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ContextRingData | TSource",
      defaultValue: "—",
      description: "上下文用量数据（used、可选 max 与 paceAt）；缺省时进入空态并渲染空环。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ContextRingData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ContextRingData；提供时 data 可以是任意结构。",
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
      description: "错误态在浮层内展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换浮层默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换浮层默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换浮层默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "明细浮层顶部标题，在各数据状态下保持可见。",
    },
    {
      name: "details",
      type: "ReactNode",
      defaultValue: "—",
      description: "成功态浮层中追加的自定义明细（如缓存详情、自动压缩目标、费用）。",
    },
    {
      name: "size",
      type: "number",
      defaultValue: "16",
      description: "SVG 尺寸（px），viewBox 固定 16×16 整体缩放。",
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "0.75",
      description: "进入警示色调的用量比例（0–1）。",
    },
    {
      name: "criticalAt",
      type: "number",
      defaultValue: "0.9",
      description: "进入危险色调的用量比例（0–1）。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控明细浮层展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始明细浮层展开状态。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "formatRingTokens",
      description: "覆盖已用与总量 token 的数值格式。",
    },
    {
      name: "labels",
      type: "Partial<ContextRingLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖浮层标题、压缩按钮、读屏文案、配速提示与状态文案。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "明细浮层展开状态变化时触发。",
    },
    {
      name: "onCompact",
      type: "(data: ContextRingData) => void",
      defaultValue: "—",
      description: "提供时在成功态浮层渲染压缩按钮，点击回调当前数据并关闭浮层。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "触发器是语义按钮，aria-label 随数据状态播报加载、未知、错误或完整百分比与已用/总量。",
    "悬停与键盘聚焦都会打开明细浮层，Escape 或外部交互关闭；加载态标记 aria-busy，错误态以 role='alert' 播报。",
    "用量语义同时由着色与百分比文字传达；弧线过渡遵循 prefers-reduced-motion。",
  ],
};
