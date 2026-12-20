import type { ComponentDoc } from "./registry.types";

export const TRACE_WATERFALL_DOC: ComponentDoc = {
  slug: "trace-waterfall",
  name: "Trace Waterfall",
  description:
    "把一次智能体运行拆成时间轴上的甘特条带。跨度树由使用者提供并可经 adapter 从自有追踪结构转换；时间刻度网格贯穿条形区，LLM、工具与子代理按类型着色，live 模式下运行中条带随内部时钟伸长、now 竖线右移；子代理子树可折叠，行可展开查看模型、错误与输入输出，最慢调用带徽标，数据区域支持加载 / 空 / 错误状态，全部文案与格式化可覆盖。",
  category: "ai",
  registryName: "trace-waterfall",
  createdAt: "2026-12-12",
  usage: `import { TraceWaterfall, type TraceWaterfallData } from "@/components/ui/trace-waterfall";

// 追踪后端返回的原始结构：扁平跨度列表，以 parentId 表达嵌套
interface SpanRow {
  spanId: string;
  parentId: string | null;
  operation: string;
  type: "agent" | "llm" | "tool";
  failed: boolean;
  startMs: number;
  endMs: number | null;
}

const toTrace = (rows: SpanRow[]): TraceWaterfallData => {
  const toSpan = (row: SpanRow): TraceWaterfallData => ({
    id: row.spanId,
    name: row.operation,
    kind: row.type,
    status: row.failed ? "failed" : row.endMs === null ? "running" : "done",
    start: row.startMs,
    end: row.endMs ?? undefined,
    children: rows.filter((child) => child.parentId === row.spanId).map(toSpan),
  });
  return toSpan(rows.find((row) => row.parentId === null)!);
};

export function RunTrace({ rows, isLoading, error, refetch, openId, setOpenId }: {
  rows?: SpanRow[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openId?: string;
  setOpenId: (id: string | undefined) => void;
}) {
  return (
    <TraceWaterfall
      title="运行追踪"
      data={rows}
      adapter={toTrace}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      openId={openId}
      onOpenChange={setOpenId}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "live 模式下的定价页上线运行",
      description:
        "编排者下嵌套规划、研究子代理（可折叠的三条子调用）与编码子代理；失败工具以红色呈现，运行中的修复条带随内部时钟伸长、now 竖线右移，最慢调用带徽标；展开行经 openId / onOpenChange 受控。",
      file: "trace-waterfall/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏与类型图例在各状态下保持可见。",
      file: "trace-waterfall/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入扁平跨度列表",
      description:
        "data 直接传入后端的扁平 OTel 风格跨度列表，adapter 还原为跨度树；同时演示 labels、formatCost 与 formatDuration 覆盖为英文界面。",
      file: "trace-waterfall/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TraceWaterfallData | TSource",
      defaultValue: "—",
      description: "根跨度（TraceWaterfallSpan），children 递归表示嵌套调用；缺省时进入空态",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TraceWaterfallData",
      defaultValue: "—",
      description: "把自有追踪结构转换为跨度树；提供时 data 可以是任意结构",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态",
    },
    {
      name: "labels",
      type: "Partial<TraceWaterfallLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案：标题、跨度计数、实时徽标、类型与状态、统计标签、刻度轴列名、最慢徽标、折叠按钮名称、详情字段与状态文案",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "面板标题，同时作为区域的可访问名称",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "—",
      description: "运行中的当前时间；提供后运行中条带延伸到该时刻并绘制 now 竖线",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description:
        "实时模式：内部以 100ms 步进推进时钟，运行中条带伸长、now 线右移，卸载时自动清理",
    },
    {
      name: "startedAt",
      type: "number",
      defaultValue: "根跨度 start",
      description: "时间轴原点",
    },
    {
      name: "openId",
      type: "string",
      defaultValue: "—",
      description: "受控展开的跨度 id",
    },
    {
      name: "defaultOpenId",
      type: "string",
      defaultValue: "—",
      description: "非受控初始展开的跨度 id",
    },
    {
      name: "markSlowest",
      type: "boolean",
      defaultValue: "true",
      description: "是否标出耗时最长的跨度",
    },
    {
      name: "minRange",
      type: "number",
      defaultValue: "1000",
      description: "时间轴最小范围（毫秒）",
    },
    {
      name: "formatCost",
      type: "(cost: number) => string",
      defaultValue: "美元两位小数",
      description: "成本格式化函数",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / s / m 自适应",
      description: "时长格式化函数，作用于统计、刻度与条带读数",
    },
    {
      name: "onOpenChange",
      type: "(id: string | undefined) => void",
      defaultValue: "—",
      description: "展开状态变化时触发",
    },
  ],
  accessibility: [
    "面板是以标题命名的 region（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每个跨度是带 aria-expanded 的按钮；按钮内以读屏文本附带类型与状态，展开区在收起时设置 inert，避免焦点进入不可见内容。",
    "子代理子树折叠是独立的 chevron 按钮，aria-expanded 表达展开状态，折叠后以 +N 徽标提示隐藏的调用数。",
    "条带颜色之外，跨度名称、类型与状态读屏文本以及错误文案共同传达语义，不依赖颜色单独区分。",
    "运行中条带使用脉冲动画，prefers-reduced-motion 下停止。",
  ],
};
