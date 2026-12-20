import type { ComponentDoc } from "./registry.types";

export const BREAKDOWN_CHART_DOC: ComponentDoc = {
  slug: "breakdown-chart",
  name: "Breakdown Chart",
  category: "charts",
  registryName: "breakdown-chart",
  createdAt: "2026-12-20",
  description:
    "带指标、分组与堆叠维度选择器的堆叠柱状分布图。数据由使用者提供并可经 adapter 转换，支持受控维度切换、柱体与数据表双向联动、图例过滤及加载 / 空 / 错误状态。",
  usage: `import { useState } from "react";
import {
  BreakdownChart,
  type BreakdownChartData,
} from "@/components/ui/breakdown-chart";

interface IncidentReport {
  entries: { service: string; severity: string; minutes: number }[];
}

const toBreakdown = (res: IncidentReport): BreakdownChartData => ({
  dimensions: [
    { key: "service", label: "服务", values: ["api", "web", "worker"] },
    { key: "severity", label: "级别", values: ["sev1", "sev2", "sev3"] },
  ],
  measures: [{ key: "minutes", label: "故障时长", unit: "分钟", field: "minutes" }],
  records: res.entries,
});

export function ReliabilityCard({
  report,
  isLoading,
  error,
  refetch,
}: {
  report?: IncidentReport;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [slice, setSlice] = useState("service");
  return (
    <BreakdownChart
      title="季度故障分布"
      data={report}
      adapter={toBreakdown}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      slice={slice}
      onSliceChange={setSlice}
      onSliceSelect={(sel) => console.log(sel.value, sel.total)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多维堆叠柱图与联动明细表",
      description:
        "自由切换指标（任务数/故事点）、分组与堆叠维度，悬停或聚焦柱体可查看降序明细浮层，点击底部图例可动态隐藏并重算纵轴刻度。",
      file: "breakdown-chart/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动图表区的加载骨架、空态与带重试的错误态；卡片标题栏在各状态下保持可见。",
      file: "breakdown-chart/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有统计接口",
      description:
        "data 直接传入后端故障报表响应，经 adapter 转换为 BreakdownChartData，并演示 palette、formatValue 与 labels 覆盖。",
      file: "breakdown-chart/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 托盘嵌卡、虚线网格与直角柱体",
      description:
        "采用 Classic 灰底外托盘、胶囊选择器、虚线水平网格与直角柱帽配色，明细表支持横向键盘滚动。",
      file: "breakdown-chart/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "BreakdownChartData | TSource",
      defaultValue: "—",
      description: "包含 records、dimensions 与 measures 的聚合数据模型，或自有接口原始数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => BreakdownChartData",
      defaultValue: "—",
      description: "将自有接口结构转换为 BreakdownChartData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有记录与维度定义为 success，否则为 empty。",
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
      description: "卡片或 Classic 外托盘顶部标题。",
    },
    {
      name: "measure",
      type: "string",
      defaultValue: "—",
      description: "受控的当前度量指标 key。",
    },
    {
      name: "defaultMeasure",
      type: "string",
      defaultValue: "首项指标",
      description: "非受控模式的初始度量指标 key。",
    },
    {
      name: "slice",
      type: "string",
      defaultValue: "—",
      description: "受控的横轴分组维度 key。",
    },
    {
      name: "defaultSlice",
      type: "string",
      defaultValue: "首项维度",
      description: "非受控模式的初始横轴分组维度 key。",
    },
    {
      name: "segment",
      type: "string",
      defaultValue: "—",
      description: '受控的堆叠维度 key；设为 "none" 表示不堆叠。',
    },
    {
      name: "defaultSegment",
      type: "string",
      defaultValue: "次项维度",
      description: '非受控模式的初始堆叠维度 key；可设为 "none"。',
    },
    {
      name: "hiddenSegments",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已隐藏堆叠分段 value 列表。",
    },
    {
      name: "defaultHiddenSegments",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控模式的初始隐藏堆叠分段列表。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 圆角柱帽简洁卡或 Classic 托盘虚线网格直角柱外观。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "按 surface 取色",
      description: "维度值未指定 color 时依次使用的颜色。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "按当前语言环境格式化",
      description: "覆盖图表纵轴、浮层、总计与明细表的数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<BreakdownChartLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖选择器、无障碍标签、图例操作及数据状态文案。",
    },
    {
      name: "onMeasureChange",
      type: "(key: string) => void",
      defaultValue: "—",
      description: "切换度量指标时触发。",
    },
    {
      name: "onSliceChange",
      type: "(key: string) => void",
      defaultValue: "—",
      description: "切换分组维度时触发。",
    },
    {
      name: "onSegmentChange",
      type: "(key: string) => void",
      defaultValue: "—",
      description: "切换堆叠维度时触发。",
    },
    {
      name: "onHiddenSegmentsChange",
      type: "(segments: string[]) => void",
      defaultValue: "—",
      description: "切换图例显隐或点击显示全部时触发。",
    },
    {
      name: "onSliceSelect",
      type: "(selection: BreakdownSliceSelection) => void",
      defaultValue: "—",
      description: "点击柱体时回调分组键值、名称与当前可见总值。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "每根柱体均为可聚焦按钮并读出分组名称与当前可见总值，键盘聚焦即展开悬浮明细浮层。",
    "下方联动数据表支持键盘横向滚动（tabIndex=0），完整呈现全部数值；加载态标记 aria-busy，错误态使用 role=alert。",
    "底部图例按钮暴露 aria-pressed 状态，切换后同步更新总计、柱体堆叠与纵轴刻度。",
  ],
};
