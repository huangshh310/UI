import type { ComponentDoc } from "./registry.types";

export const TREND_CHART_DOC: ComponentDoc = {
  slug: "trend-chart",
  name: "Trend Chart",
  description:
    "可嵌入任意卡片与看板布局的轻量趋势图：同一份数据即可切换折线、面积、柱状与迷你图形态，支持同期对比虚线/配对柱、指针与键盘漫游、多图联动漫游、adapter 适配及加载 / 空 / 错误状态。",
  category: "charts",
  registryName: "trend-chart",
  createdAt: "2026-12-25",
  usage: `import { useState } from "react";
import { TrendChart, type TrendChartData } from "@/components/ui/trend-chart";

interface BillingTelemetry {
  days: string[];
  current: (number | null)[];
  previous: (number | null)[];
}

const toTrendData = (res: BillingTelemetry): TrendChartData => ({
  labels: res.days,
  series: [
    { id: "curr", label: "本周期", values: res.current, color: "#0190fe" },
    { id: "prev", label: "上一周期", values: res.previous, previous: true },
  ],
});

export function SpendOverview({
  response,
  isLoading,
  error,
  refetch,
}: {
  response?: BillingTelemetry;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  return (
    <TrendChart
      variant="area"
      data={response}
      adapter={toTrendData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      index={activeIdx}
      onIndexChange={setActiveIdx}
      format={(n) => \`¥\${Math.round(n)}\`}
      label="AI 推理支出趋势"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 双层联动趋势看板",
      description:
        "上层主卡支持折线 / 面积 / 柱状与 7天 / 30天切换，下层 3 张迷你 KPI 卡片通过受控 index 与主图保持同一天高亮联动。",
      file: "trend-chart/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 托盘嵌卡与配对对比柱",
      description:
        'surface="classic" 与 variant="bar" 组合：柔和托盘包裹直角配对柱与虚线网格，漫游时自动柔化非当前列。',
      file: "trend-chart/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "由 status 驱动图表区的加载骨架、空态与带重试操作的错误态，切换至成功态后无缝恢复交互漫游。",
      file: "trend-chart/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有指标接口与断点缩放",
      description:
        "直接传入后端延迟监测响应并由 adapter 转换，启用 zero={false} 放大波动区间并安全处理 null 断点。",
      file: "trend-chart/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TrendChartData | TSource",
      defaultValue: "—",
      description: "包含 labels、可选 tooltipLabels 与 series 的趋势数据，或自有接口原始响应。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TrendChartData",
      defaultValue: "—",
      description: "将自有接口结构转换为 TrendChartData；提供时 data 可为任意类型。",
    },
    {
      name: "variant",
      type: '"line" | "area" | "bar" | "sparkline"',
      defaultValue: '"line"',
      description: "图表形态：折线、渐变面积、配对柱状或无轴迷你图。",
    },
    {
      name: "format",
      type: "(n: number) => string",
      defaultValue: "紧凑数值格式",
      description: "浮层与迷你标签中的数值格式化函数。",
    },
    {
      name: "axisFormat",
      type: "(n: number) => string",
      defaultValue: "复用 format",
      description: "Y 轴刻度专属格式化函数。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "168 / sparkline 40",
      description: "绘图区域高度（像素）。",
    },
    {
      name: "axis",
      type: 'boolean | "x"',
      defaultValue: "true / sparkline false",
      description: '控制坐标轴显示：true 显示 XY 轴、"x" 仅显示横轴、false 隐藏坐标轴。',
    },
    {
      name: "tooltip",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示悬浮提示卡或迷你数值药丸。",
    },
    {
      name: "zero",
      type: "boolean",
      defaultValue: "true",
      description: "纵轴是否强制包含 0；设为 false 时贴合数据波动区间（柱状图始终包含 0）。",
    },
    {
      name: "index",
      type: "number | null",
      defaultValue: "—",
      description: "受控的当前激活数据点索引，可用于多张趋势图同步联动。",
    },
    {
      name: "defaultIndex",
      type: "number",
      defaultValue: "—",
      description: "非受控模式下的初始激活索引。",
    },
    {
      name: "onIndexChange",
      type: "(index: number | null) => void",
      defaultValue: "—",
      description: "指针滑过、移出或键盘漫游改变激活索引时触发。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "labels.chartAria",
      description: "绘图区 figure 的无障碍名称（aria-label）。",
    },
    {
      name: "fill",
      type: "TrendFillConfig",
      defaultValue: "{ opacity: 0.2, fade: 1 }",
      description: "面积与迷你图的渐变填充起始透明度与渐隐位置配置。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格：clean 实线网格圆角柱或 classic 虚线网格直角柱。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；缺省时按 data 有效性自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误说明。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "labels",
      type: "Partial<TrendChartLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖无障碍名称、空值占位符及加载 / 空 / 错误 / 重试文案。",
    },
  ],
  accessibility: [
    "绘图区域采用可聚焦 figure（tabIndex=0 + aria-label），支持 ArrowLeft / ArrowRight / Home / End 逐点漫游与 Escape 收起浮层。",
    "浮动提示卡与迷你标签采用语义 output（aria-live=polite），避免误用 div role=status 并实时播报当前聚焦点数值。",
    "揭示动效与柱体升起遵循 prefers-reduced-motion，减弱动态偏好下直接呈现完整图形。",
  ],
};
