import type { ComponentDoc } from "./registry.types";

export const CONTEXT_DOC: ComponentDoc = {
  slug: "context",
  name: "Context",
  description:
    "AI 上下文窗口环形进度微胶囊与分段 Token 预算检查器：数据由使用者提供并可经 adapter 转换，支持分段高亮、加载 / 空 / 错误状态与压缩回调。",
  category: "ai",
  registryName: "context",
  createdAt: "2026-11-23",
  usage: `import { Context, type ContextData } from "@/components/ui/context";

interface TelemetryResponse {
  model: string;
  limit: number;
  buckets: { id: string; label: string; tokens: number }[];
}

const toContext = (res: TelemetryResponse): ContextData => ({
  maxTokens: res.limit,
  modelName: res.model,
  segments: res.buckets,
});

export function UsagePill({ response, isLoading, error, refetch, onCompact }: {
  response?: TelemetryResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onCompact: (data: ContextData) => void;
}) {
  return (
    <Context
      data={response}
      adapter={toContext}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onCompact={onCompact}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "环形上下文微胶囊与浮层明细",
      description:
        "平时仅占胶囊大小，接近上限时自动切换预警语义色；点击展开分段明细，点击压缩后由外部执行摘要并更新数据。",
      file: "context/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "context/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口与格式覆盖",
      description:
        "data 直接传入后端遥测响应，经 adapter 转换为 ContextData，并演示 formatValue 与 labels 覆盖。",
      file: "context/adapter.tsx",
      directory: false,
    },
    {
      slug: "inline",
      name: "内联展开明细面板",
      description: "通过 variant='inline' 直接平铺堆叠进度条与可交互分段图例。",
      file: "context/inline.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "工具栏紧凑胶囊与高水位预警",
      description: "展示 size='sm'、subtle/glass 表面以及 85%+ 占用时的自动告警提示。",
      file: "context/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ContextData | TSource",
      defaultValue: "—",
      description:
        "上下文窗口数据（maxTokens、segments 与可选 modelName、costLabel、savedTokens）；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ContextData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ContextData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有分段数据为 success，否则为 empty。",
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
      name: "variant",
      type: '"pill" | "inline"',
      defaultValue: '"pill"',
      description: "展示形态：环形胶囊浮层或内联展开面板。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "胶囊高度或面板内边距紧凑度。",
    },
    {
      name: "surface",
      type: '"default" | "subtle" | "glass"',
      defaultValue: '"default"',
      description: "表面材质风格。",
    },
    {
      name: "showCost",
      type: "boolean",
      defaultValue: "true",
      description: "data.costLabel 存在时是否展示预估成本徽章。",
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "80",
      description: "进入建议压缩提示的占用百分比阈值。",
    },
    {
      name: "criticalAt",
      type: "number",
      defaultValue: "90",
      description: "进入接近上限告警的占用百分比阈值。",
    },
    {
      name: "compacting",
      type: "boolean",
      defaultValue: "false",
      description: "外部压缩进行中状态，为 true 时禁用压缩按钮。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控浮层展开态（仅 pill 形态）。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始浮层展开态。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "浮层展开状态切换回调。",
    },
    {
      name: "focusedSegmentId",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前高亮分段 ID。",
    },
    {
      name: "defaultFocusedSegmentId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始高亮分段 ID。",
    },
    {
      name: "onFocusedSegmentChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "分段高亮切换时回调。",
    },
    {
      name: "onSegmentSelect",
      type: "(segment: ContextSegment) => void",
      defaultValue: "—",
      description: "点击分段图例时回调原始分段数据。",
    },
    {
      name: "onCompact",
      type: "(data: ContextData) => void",
      defaultValue: "—",
      description: "点击压缩上下文按钮时回调；未提供时不渲染压缩按钮。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "紧凑数字格式",
      description: "覆盖全部 Token 数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<ContextLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案与状态文案。",
    },
  ],
  accessibility: [
    "触发器动态播报上下文占用百分比与已用 Token，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "分段图例按钮暴露 aria-pressed，支持纯键盘聚焦切换分段高亮，全部过渡遵循 prefers-reduced-motion。",
  ],
};
