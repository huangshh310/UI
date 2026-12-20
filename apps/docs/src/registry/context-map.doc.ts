import type { ComponentDoc } from "./registry.types";

export const CONTEXT_MAP_DOC: ComponentDoc = {
  slug: "context-map",
  name: "Context Map",
  description:
    "用矩形面积表示上下文用量：数据由使用者提供并可经 adapter 转换，悬停或点按色块查看明细，切换压缩前后视图，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "context-map",
  createdAt: "2026-12-12",
  usage: `import { ContextMap, type ContextMapData } from "@/components/ui/context-map";

interface BudgetResponse {
  model: string;
  limit: number;
  blocks: { id: string; label: string; kind: "system" | "tools" | "file" | "chat"; tokens: number }[];
}

const toMapData = (res: BudgetResponse): ContextMapData => ({
  model: res.model,
  limit: res.limit,
  blocks: res.blocks,
});

export function BudgetMap({ response, isLoading, error, refetch, onSelect }: {
  response?: BudgetResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSelect: (blockId: string) => void;
}) {
  return (
    <ContextMap
      data={response}
      adapter={toMapData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelect={onSelect}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "智能体上下文与压缩对照",
      description:
        "切换智能体查看不同大小的窗口，逐轮加入对话和工具结果，压缩后切换合并前后视图查看释放空间。",
      file: "context-map/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "context-map/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有预算快照与英文文案",
      description:
        "data 直接传入后端窗口快照结构，经 adapter 转换为 ContextMapData，并演示 formatValue 与 labels 覆盖。",
      file: "context-map/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ContextMapData | TSource",
      defaultValue: "—",
      description:
        "包含 blocks、limit 与可选 compaction、model 的占用图数据；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ContextMapData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ContextMapData；提供时 data 可以是任意结构。",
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
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      description: "面板标题。",
    },
    {
      name: "model",
      type: "string",
      defaultValue: "data.model",
      description: "模型标识；传入时覆盖 data.model。",
    },
    {
      name: "modelIcon",
      type: "ReactNode",
      defaultValue: "—",
      description: "模型图标。",
    },
    {
      name: "agentSelector",
      type: "ReactNode",
      defaultValue: "—",
      description: "替代模型与窗口标签的智能体选择控件。",
    },
    {
      name: "view",
      type: '"before" | "after"',
      defaultValue: "—",
      description: "受控对照视图。",
    },
    {
      name: "defaultView",
      type: '"before" | "after"',
      defaultValue: '"after"',
      description: "非受控初始视图。",
    },
    {
      name: "onViewChange",
      type: "(view: ContextMapView) => void",
      defaultValue: "—",
      description: "对照视图切换时触发。",
    },
    {
      name: "selectedId",
      type: "string",
      defaultValue: "—",
      description: "受控当前选中内容块 ID。",
    },
    {
      name: "defaultSelectedId",
      type: "string",
      defaultValue: "—",
      description: "非受控初始选中内容块 ID。",
    },
    {
      name: "onSelectedIdChange",
      type: "(blockId: string | undefined) => void",
      defaultValue: "—",
      description: "选中内容块 ID 变化时触发。",
    },
    {
      name: "onSelect",
      type: "(blockId: string, block?: ContextMapBlock) => void",
      defaultValue: "—",
      description: "选中内容块时触发，回传块 ID 与原始块数据。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "紧凑千分位",
      description: "覆盖全部 Token 数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<ContextMapLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（标题、视图切换、类型名、空闲区域与状态文案等）。",
    },
  ],
  accessibility: [
    "占用率使用 role=progressbar 与 aria-valuenow/valuemax，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每个内容块是原生按钮，aria-pressed 表达选中状态，可访问名称包含类型、token 与百分比。",
    "窄小色块和空闲区域均可用键盘打开详情，按 Esc 关闭。",
    "压缩对照切换使用 aria-pressed 的双按钮组；过渡与脉冲动画遵守 prefers-reduced-motion。",
  ],
};
