import type { ComponentDoc } from "./registry.types";

export const CONTEXT_WINDOW_DOC: ComponentDoc = {
  slug: "context-window",
  name: "Context Window",
  description:
    "用方格显示系统提示、工具、文件和对话各占多少上下文。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态，提供回调时渲染移除文件、压缩对话与底部动作入口。",
  category: "ai",
  registryName: "context-window",
  usage: `import { ContextWindow, type ContextWindowData } from "@/components/ui/context-window";

interface QuotaResponse {
  model: string;
  limit: number;
  buckets: { id: string; name: string; tokens: number; compressible?: boolean }[];
}

const toContextWindow = (res: QuotaResponse): ContextWindowData => ({
  model: res.model,
  limit: res.limit,
  parts: res.buckets.map((b) => ({
    id: b.id,
    label: b.name,
    tokens: b.tokens,
    compact: b.compressible,
  })),
});

export function SessionContext({ response, isLoading, error, refetch, onCompact }: {
  response?: QuotaResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onCompact: (partId: string) => Promise<void>;
}) {
  return (
    <ContextWindow
      data={response}
      adapter={toContextWindow}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onCompact={onCompact}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "查看占用与释放空间",
      description:
        "受控展开引用文件并逐个移除，点击压缩触发异步回调并播报释放量，底部按钮触发重置会话。",
      file: "context-window/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题与模型徽章在各状态下保持可见。",
      file: "context-window/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "通过 adapter 转换后端原始结构，并结合 formatValue 与 labels 定制展示文案。",
      file: "context-window/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ContextWindowData | TSource",
      defaultValue: "—",
      description: "上下文数据（parts、limit、可选 model）；缺省或 parts 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ContextWindowData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ContextWindowData；提供时 data 可以是任意结构。",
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
      defaultValue: "labels.title",
      description: "面板标题，也是读屏分组名称，在非成功态保持可见。",
    },
    {
      name: "model",
      type: "string",
      defaultValue: "data.model",
      description: "覆盖右上角展示的模型名称。",
    },
    {
      name: "modelIcon",
      type: "ReactNode",
      defaultValue: "—",
      description: "右上角模型名称左侧的图标。",
    },
    {
      name: "expanded",
      type: "string[]",
      defaultValue: "—",
      description: "受控展开的分类 ID 列表。",
    },
    {
      name: "defaultExpanded",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始展开的分类 ID 列表。",
    },
    {
      name: "compacting",
      type: "string",
      defaultValue: "—",
      description: "外部控制的正在压缩分类 ID，完成后清空并更新 data。",
    },
    {
      name: "actionLabel",
      type: "ReactNode",
      defaultValue: "labels.action",
      description: "底部行动按钮文案，配合 onAction 使用。",
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "0.8",
      description: "开始提示预警剩余容量的用量比例，达到 95% 后显示已满状态。",
    },
    {
      name: "cells",
      type: "number",
      defaultValue: "216",
      description: "方格矩阵的格子总数。",
    },
    {
      name: "columns",
      type: "number",
      defaultValue: "36",
      description: "方格矩阵的每行列数，窄屏容器自动减少列数。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置语义色板",
      description: "覆盖未指定 color 的分类颜色序列。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "windowTokens",
      description: "覆盖全部 token 数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<ContextWindowLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、压缩按钮、移除按钮无障碍名、状态播报与数据状态文案。",
    },
    {
      name: "onExpandedChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "展开或收起分类分组时触发，返回新的展开 ID 列表。",
    },
    {
      name: "onRemoveItem",
      type: "(partId: string, itemId: string) => void",
      defaultValue: "—",
      description: "提供时为未锁定分类的子项渲染移除按钮，点击后由调用方更新数据。",
    },
    {
      name: "onCompact",
      type: "(partId: string) => void | Promise<void>",
      defaultValue: "—",
      description: "提供时为可压缩分类渲染压缩按钮，等待期间展示进度并按新数据播报释放量。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "提供时在底部渲染行动按钮，点击触发回调；未提供时不渲染。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "读屏软件直接读取总用量、容量与百分比，跳过装饰方格和滚动数字；加载态标记 aria-busy，错误态以 role='alert' 播报。",
    "Tab 访问文件分组、移除按钮、压缩和底部操作。Enter 或空格激活，折叠时跳过隐藏文件。",
    "底部状态区通过 output 播报压缩进度和节省用量，减少动态效果时关闭扫光。",
  ],
};
