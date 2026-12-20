import type { ComponentDoc } from "./registry.types";

export const CONTEXT_COMPACTION_DOC: ComponentDoc = {
  slug: "context-compaction",
  name: "Context Compaction",
  description:
    "查看上下文窗口里每条记录占用的 token：数据由使用者提供并可经 adapter 转换，压缩时高亮待合并条目，完成后可从摘要回看原始记录，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "context-compaction",
  usage: `import { ContextCompaction, type ContextCompactionData } from "@/components/ui/context-compaction";

interface TraceResponse {
  model: string;
  limit: number;
  items: { id: string; kind: "system" | "user" | "assistant" | "tool" | "file" | "summary"; label: string; tokens: number }[];
}

const toCompactionData = (res: TraceResponse): ContextCompactionData => ({
  model: res.model,
  limit: res.limit,
  entries: res.items,
});

export function SessionWindow({ response, isLoading, error, refetch, onCompact }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onCompact: () => void;
}) {
  return (
    <ContextCompaction
      title="修复购物车金额"
      data={response}
      adapter={toCompactionData}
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
      name: "自动与手动压缩",
      description:
        "本地回放购物车修复过程。用量达到 160K 时自动压缩，也可点击 Compact now 提前合并；悬停或点按工具与摘要行查看明细。",
      file: "context-compaction/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题与底部操作栏在非成功态保持可见。",
      file: "context-compaction/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有会话日志与中文文案",
      description:
        "data 直接传入后端会话记录结构，经 adapter 转换为 ContextCompactionData，并演示 formatValue 与 labels 覆盖。",
      file: "context-compaction/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ContextCompactionData | TSource",
      defaultValue: "—",
      description:
        "包含 entries、limit 与可选 compacting、model 的窗口数据；缺省或条目为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ContextCompactionData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ContextCompactionData；提供时 data 可以是任意结构。",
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
      description: "任务名称。",
    },
    {
      name: "model",
      type: "string",
      defaultValue: "data.model",
      description: "标题旁的模型名称；传入时覆盖 data.model。",
    },
    {
      name: "threshold",
      type: "number",
      defaultValue: "0.8",
      description: "自动压缩阈值占容量的比例（0~1），虚线标出阈值并在达到后变色。",
    },
    {
      name: "compactDisabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用手动压缩按钮；非成功态或压缩中自动禁用。",
    },
    {
      name: "rows",
      type: "number",
      defaultValue: "7",
      description: "可见行数，超出后在列表内滚动。",
    },
    {
      name: "pinnedEntryId",
      type: "string",
      defaultValue: "—",
      description: "受控固定预览明细的条目 ID。",
    },
    {
      name: "defaultPinnedEntryId",
      type: "string",
      defaultValue: "—",
      description: "非受控初始固定预览明细的条目 ID。",
    },
    {
      name: "onPinnedEntryChange",
      type: "(id: string | undefined) => void",
      defaultValue: "—",
      description: "固定预览明细的条目变化时回调。",
    },
    {
      name: "onEntrySelect",
      type: "(entry: ContextEntry) => void",
      defaultValue: "—",
      description: "点击或键盘选择条目时回调原始条目数据。",
    },
    {
      name: "onCompact",
      type: "(entries: readonly ContextEntry[]) => void",
      defaultValue: "—",
      description: "提供后显示底部图例与手动压缩按钮；点击时回传当前条目列表。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "紧凑数字格式",
      description: "覆盖全部 Token 数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<ContextCompactionLabels>",
      defaultValue: "默认文案",
      description: "覆盖组件内部文案（用量、阈值、图例、类型名称、压缩按钮与状态文案等）。",
    },
  ],
  accessibility: [
    "用量条通过 meter 读出占用量和容量；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "Tab 进入列表，方向键逐条浏览，Home 和 End 跳转到首尾；Enter 或空格固定明细，Escape 关闭，Page Up 和 Page Down 翻阅长明细。",
    "减少动态效果时关闭扫光与入场动画，保留静态高亮。",
  ],
};
