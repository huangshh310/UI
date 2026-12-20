/**
 * GanttChart 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const GANTT_CHART_DOC: ComponentDoc = {
  slug: "gantt-chart",
  name: "GanttChart",
  description:
    "分组式项目甘特图：数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态、按日 / 按周 / 按月刻度切换、可折叠任务泳道、进度填充条、菱形里程碑、今日基准线与底部详情快览。",
  category: "display",
  registryName: "gantt-chart",
  usage: `import { GanttChart, type GanttChartData } from "@/components/ui/gantt-chart";

interface RoadmapResponse {
  tracks: { id: string; title: string }[];
  items: { id: string; trackId: string; name: string; startIso: string; endIso: string; pct: number }[];
}

const toGanttData = (res: RoadmapResponse): GanttChartData => ({
  groups: res.tracks.map((t) => ({ id: t.id, label: t.title })),
  tasks: res.items.map((item) => ({
    id: item.id,
    groupId: item.trackId,
    title: item.name,
    start: new Date(item.startIso),
    end: new Date(item.endIso),
    progress: item.pct,
  })),
});

export function RoadmapView({ response, isLoading, error, refetch }: {
  response?: RoadmapResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <GanttChart
      heading="项目排期"
      data={response}
      adapter={toGanttData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onTaskClick={(task) => openTaskDrawer(task.id)}
      onScaleChange={(scale) => savePreferredScale(scale)}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "分组泳道与今日基准线",
      description: "支持按阶段折叠泳道、切换按日 / 按周 / 按月刻度，点击任务条展开底部详情条。",
      file: "gantt-chart/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间轴区域的加载骨架、空态与错误重试视图；顶栏标题与刻度切换在各状态下保持可见。",
      file: "gantt-chart/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有排期接口",
      description:
        "data 传入原始排期响应并通过 adapter 转换为 GanttChartData，同时演示 formatDate 与 labels 覆盖。",
      file: "gantt-chart/adapter.tsx",
      directory: false,
    },
    {
      slug: "milestones",
      name: "按日精细刻度与关键里程碑",
      description: '通过 milestone: true 渲染菱形节点，配合 defaultScale="day" 追踪密集排期。',
      file: "gantt-chart/milestones.tsx",
      directory: false,
    },
    {
      slug: "interactive-progress",
      name: "受控选中与实时进度更新",
      description: "结合 selectedTaskId 与 onSelectedTaskChange 实时推进或回退任务进度条填充层。",
      file: "gantt-chart/interactive-progress.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "按月跨度紧凑视图",
      description: '使用 size="compact" 与 defaultScale="month" 在有限高度中纵览跨月排期。',
      file: "gantt-chart/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "GanttChartData | TSource",
      defaultValue: "—",
      description: "甘特图数据（tasks 与可选 groups）；缺省或任务数组为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => GanttChartData",
      defaultValue: "—",
      description: "将自有排期接口响应转换为 GanttChartData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据及任务条数推导。",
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
      name: "heading",
      type: "ReactNode",
      defaultValue: "labels.heading",
      description: "顶栏标题。",
    },
    {
      name: "scale",
      type: '"day" | "week" | "month"',
      defaultValue: "—",
      description: "受控时间刻度。",
    },
    {
      name: "defaultScale",
      type: '"day" | "week" | "month"',
      defaultValue: '"week"',
      description: "非受控初始时间刻度。",
    },
    {
      name: "today",
      type: "Date",
      defaultValue: "—",
      description: "参照“今日”的基准线日期。",
    },
    {
      name: "selectedTaskId",
      type: "string | null",
      defaultValue: "—",
      description: "受控选中任务 ID；null 表示未选中。",
    },
    {
      name: "defaultSelectedTaskId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始选中任务 ID。",
    },
    {
      name: "collapsedGroupIds",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控已折叠分组 ID 列表。",
    },
    {
      name: "defaultCollapsedGroupIds",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控初始折叠分组 ID 列表。",
    },
    {
      name: "size",
      type: '"default" | "compact"',
      defaultValue: '"default"',
      description: "行高与内边距密度。",
    },
    {
      name: "showInspector",
      type: "boolean",
      defaultValue: "true",
      description: "是否在底部展示选中任务详情条。",
    },
    {
      name: "formatDate",
      type: "(date: Date, format: GanttDateFormat) => string",
      defaultValue: "无地区默认格式",
      description: "覆盖时间轴刻度、详情区间与里程碑的日期格式。",
    },
    {
      name: "formatValue",
      type: "(progress: number) => string",
      defaultValue: "`${progress}%`",
      description: "覆盖任务进度数值格式。",
    },
    {
      name: "labels",
      type: "Partial<GanttChartLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖顶栏、刻度按钮、详情标签与数据状态文案。",
    },
    {
      name: "onScaleChange",
      type: "(scale: GanttScale) => void",
      defaultValue: "—",
      description: "切换时间刻度时触发。",
    },
    {
      name: "onSelectedTaskChange",
      type: "(taskId: string | null) => void",
      defaultValue: "—",
      description: "选中或取消选中任务、关闭详情条时触发。",
    },
    {
      name: "onTaskClick",
      type: "(task: GanttTask) => void",
      defaultValue: "—",
      description: "点击任务条或里程碑时触发。",
    },
    {
      name: "onCollapsedGroupsChange",
      type: "(groupIds: string[]) => void",
      defaultValue: "—",
      description: "折叠或展开分组泳道时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态重试按钮回调。",
    },
  ],
  accessibility: [
    "时间轴横向滚动区为可键盘聚焦的独立 <section tabIndex={0}>，配备 useId() 唯一可访问名称。",
    "每条任务条与里程碑节点均为原生按钮，播报任务名、日期区间与完成进度；加载态标注 aria-busy，错误态以 role=alert 播报。",
  ],
};
