import type { ComponentDoc } from "./registry.types";

export const REASONING_SUMMARY_DOC: ComponentDoc = {
  slug: "reasoning-summary",
  name: "Reasoning Summary",
  category: "ai",
  registryName: "reasoning-summary",
  createdAt: "2026-12-18",
  description:
    "AI 推理耗时与多模型协作摘要卡片：以按步分段彩条、双列阶段耗时、多模型推理强度手风琴与可折叠来源/步骤面板汇总一次回答的思考全貌；支持自有追踪数据 adapter、加载 / 空 / 错误状态、耗时/Tokens/费用视图切换与 Markdown 一键导出。",
  usage: `import { ReasoningSummary, type ReasoningSummaryData } from "@/components/ui/reasoning-summary";

interface TraceResponse {
  spans: { key: string; phase: string; title: string; durationMs: number; worker: string }[];
  workers: { key: string; title: string; tier: "medium" | "high" | "max"; usd: number }[];
}

const toSummary = (res: TraceResponse): ReasoningSummaryData => ({
  steps: res.spans.map((s) => ({ id: s.key, kind: s.phase, label: s.title, ms: s.durationMs, model: s.worker })),
  models: res.workers.map((w) => ({ id: w.key, name: w.title, effort: w.tier, cost: w.usd })),
});

export function TraceCard({
  response,
  isLoading,
  error,
  refetch,
  onCopy,
}: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onCopy: (md: string) => void;
}) {
  return (
    <ReasoningSummary
      data={response}
      adapter={toSummary}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      copyable
      onCopySummary={onCopy}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与流式思考回放",
      description:
        "默认 Clean 视觉预设：支持点击阶段锁定高亮关联分段与模型、手风琴展开模型详情（迷你分段条、Token 与费用）、互斥展开引用来源与步骤清单，以及流式推理态回放。",
      file: "reasoning-summary/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 风格与运行中流式态",
      description:
        '使用 surface="classic" 胶囊进度条与圆角徽标，演示 running 态像素徽记闪烁、进度段高光扫光与 estimate 灰色预估剩余轨道。',
      file: "reasoning-summary/classic.tsx",
      directory: false,
    },
    {
      slug: "extensions",
      name: "扩展模式：自定义阶段、多维指标与 Markdown 导出",
      description:
        "按需启用 showMetrics、metricModes（耗时/Tokens/费用）、copyable、模型缓存命中率、步骤置信度与可展开推理细节，以及自定义安全复核阶段。",
      file: "reasoning-summary/extensions.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动推理内容区的加载骨架、空态与错误重试视图，头部标题栏保持可见。",
      file: "reasoning-summary/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有追踪结构",
      description:
        "通过 adapter 将后端原始 Trace 结构转换为 ReasoningSummaryData，并配合 labels 切换英文文案。",
      file: "reasoning-summary/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ReasoningSummaryData | TSource",
      defaultValue: "—",
      description:
        "推理摘要数据（steps、models、sources、sourceCount）；搭配 adapter 时可传任意源数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ReasoningSummaryData",
      defaultValue: "—",
      description: "把自有追踪或接口数据转换为 ReasoningSummaryData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时 steps 非空为 success，否则为 empty。",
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
      name: "labels",
      type: "Partial<ReasoningSummaryLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案（状态提示、度量名称、来源/步骤统计、Markdown 标题与无障碍文本等）。",
    },
    {
      name: "running",
      type: "boolean",
      defaultValue: "false",
      description: "是否处于流式推理中；任一步骤 running 为 true 时同样视为推理中。",
    },
    {
      name: "estimate",
      type: "number",
      defaultValue: "—",
      description: "推理中预估总耗时（毫秒），用于在分段条右侧绘制预估剩余轨道。",
    },
    {
      name: "kinds",
      type: "Record<string, ReasonKindConfig>",
      defaultValue: "内置 4 阶段",
      description: "覆盖或扩展推理阶段的名称、颜色与图标。",
    },
    {
      name: "agent",
      type: "ReasonAgent",
      defaultValue: "默认蓝",
      description: "Agent 像素徽记标识与主色调（{ id, color? }）。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "是否默认展开推理步骤面板。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 或 Classic 视觉预设。",
    },
    {
      name: "showMetrics",
      type: "boolean",
      defaultValue: "false",
      description: "是否在顶部显示 Token 与费用汇总。",
    },
    {
      name: "metricModes",
      type: 'readonly ("time" | "tokens" | "cost")[]',
      defaultValue: "—",
      description: "可切换的度量维度列表；多于一项时渲染切换控件。",
    },
    {
      name: "metricMode",
      type: '"time" | "tokens" | "cost"',
      defaultValue: "—",
      description: "受控的当前度量维度。",
    },
    {
      name: "defaultMetricMode",
      type: '"time" | "tokens" | "cost"',
      defaultValue: '"time"',
      description: "非受控的初始度量维度。",
    },
    {
      name: "onMetricModeChange",
      type: '(mode: "time" | "tokens" | "cost") => void',
      defaultValue: "—",
      description: "度量维度切换时触发。",
    },
    {
      name: "copyable",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示一键复制 Markdown 摘要按钮。",
    },
    {
      name: "onCopySummary",
      type: "(markdown: string) => void",
      defaultValue: "—",
      description: "点击复制按钮时回调生成的 Markdown 摘要文本。",
    },
    {
      name: "formatValue",
      type: "(value: number, kind: ReasoningValueKind) => string",
      defaultValue: "内置格式",
      description: "覆盖时长、Token、费用与计数的展示格式。",
    },
  ],
  accessibility: [
    '分段进度条声明 role="img" 并汇总各阶段耗时作为可访问名称；模型、来源与步骤触发按钮均维护 aria-expanded 与 aria-controls。',
    "阶段按钮组支持 ← / → / ↑ / ↓ / Home / End 网格键盘游走与锁定高亮；按 Esc 统一收起已展开面板与锁定状态。",
    '加载态标记 aria-busy，错误态以 role=alert 播报；底部包含 aria-live="polite" 区域播报推理完成耗时与步骤数；全部流光与闪烁动效遵循 prefers-reduced-motion，触控设备自动扩大按钮热区。',
  ],
};
