import type { ComponentDoc } from "./registry.types";

export const STAT_CARD_DOC: ComponentDoc = {
  slug: "stat-card",
  name: "Stat Card",
  description:
    "指标统计卡片与迷你趋势图（StatSparkline）组合。数据由使用者提供并可经 adapter 从自有接口转换，支持数值平滑滚动、正向/反向增幅语义（lowerIsBetter）、stacked / inline 布局以及加载 / 空 / 错误状态视图。",
  category: "charts",
  registryName: "stat-card",
  usage: `import { StatCard, type StatCardData } from "@/components/ui/stat-card";

interface MetricResponse {
  p95Ms: number;
  deltaPct: number;
  history: { day: string; ms: number }[];
}

const toStatData = (res: MetricResponse): StatCardData => ({
  value: res.p95Ms,
  change: res.deltaPct,
  changeLabel: "较上周",
  series: res.history.map((row) => ({ label: row.day, value: row.ms })),
});

export function LatencyCard({ response, isLoading, error, refetch }: {
  response?: MetricResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <StatCard
      label="P95 首字延迟"
      data={response}
      adapter={toStatData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      lowerIsBetter
      formatValue={(n) => \`\${Math.round(n)} ms\`}
      onClick={(metric) => inspectMetric(metric)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 2×2 指标网格与周期数值滚动",
      description:
        'surface="clean" 风格：在近 7 天与近 30 天间切换，驱动四个指标卡片数值滚动与面积/柱状迷你趋势图更新，延迟指标启用 lowerIsBetter。',
      file: "stat-card/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态；卡片标题栏在非成功状态下保持可见。",
      file: "stat-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始指标对象，经 adapter 转换为 StatCardData 并自动渲染内置 StatSparkline。",
      file: "stat-card/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 柔和卡片与行内布局对比",
      description:
        'surface="classic" 风格：对比默认 stacked 纵向布局与 layout="inline" 紧凑横排布局。',
      file: "stat-card/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "必填",
      description: "指标卡片标题，在所有数据状态下保持可见。",
    },
    {
      name: "data",
      type: "StatCardData | TSource",
      defaultValue: "—",
      description: "指标数据：value、可选 change、changeLabel 与 series；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => StatCardData",
      defaultValue: "—",
      description: "把自有接口数据转换为 StatCardData；提供时 data 可为任意结构。",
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
      type: "Partial<StatCardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内置迷你图无障碍名称与加载/空/错误/重试等状态文案。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑千分位",
      description: "覆盖数值展示格式。",
    },
    {
      name: "formatChange",
      type: "(change: number) => string",
      defaultValue: "百分比（1 位小数）",
      description: "覆盖涨跌幅展示格式。",
    },
    {
      name: "lowerIsBetter",
      type: "boolean",
      defaultValue: "false",
      description: "设为 true 时下降标记为正向语义，上升标记为负向语义。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题前置图标。",
    },
    {
      name: "chart",
      type: "ReactNode",
      defaultValue: "按 data.series 自动渲染",
      description: "自定义趋势图插槽（可传入受控联动的 StatSparkline）。",
    },
    {
      name: "sparklineVariant",
      type: '"area" | "bar"',
      defaultValue: '"area"',
      description: "内置 StatSparkline 的图表类型。",
    },
    {
      name: "sparklineColor",
      type: "string",
      defaultValue: '"var(--ui-trail)"',
      description: "内置 StatSparkline 的主题色。",
    },
    {
      name: "layout",
      type: '"stacked" | "inline"',
      defaultValue: '"stacked"',
      description: "卡片主体排版方式：纵向堆叠或左右并排。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "卡片底部补充信息区。",
    },
    {
      name: "action",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题栏右侧自定义动作插槽。",
    },
    {
      name: "href",
      type: "string",
      defaultValue: "—",
      description: "点击卡片跳转地址（仅允许相对路径及 http:/https: 协议）。",
    },
    {
      name: "onClick",
      type: "(data: StatCardData) => void",
      defaultValue: "—",
      description: "点击卡片时回调当前指标数据；未提供且无 href 时不渲染点击层。",
    },
    {
      name: "selected",
      type: "boolean",
      defaultValue: "—",
      description: "卡片选中态，false 时自动降低非选中项不透明度。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "数值滚动过渡遵循 prefers-reduced-motion，开启减弱动效时直接呈现最终值。",
    "外链地址经协议白名单校验；涨跌幅同时提供方向箭头与颜色语义。",
  ],
};
