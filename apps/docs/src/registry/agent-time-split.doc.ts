import type { ComponentDoc } from "./registry.types";

export const AGENT_TIME_SPLIT_DOC: ComponentDoc = {
  slug: "agent-time-split",
  name: "AgentTimeSplit",
  description:
    "用分段刻度展示智能体的总耗时、各项时长和占比。数据由使用者提供并可经 adapter 从遥测接口转换，支持加载 / 空 / 错误状态、受控高亮与点击回调。",
  category: "ai",
  registryName: "agent-time-split",
  usage: `import { AgentTimeSplit, type AgentTimeSplitData } from "@/components/ui/agent-time-split";

interface TelemetryResponse {
  buckets: { phase: string; name: string; seconds: number }[];
}

const toTimeSlices = (res: TelemetryResponse): AgentTimeSplitData =>
  res.buckets.map((bucket) => ({
    id: bucket.phase,
    label: bucket.name,
    ms: bucket.seconds * 1000,
  }));

export function TimeSplitCard({ response, isLoading, error, refetch }: {
  response?: TelemetryResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentTimeSplit
      title="客服智能体本周耗时"
      live
      data={response}
      adapter={toTimeSlices}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={() => openDetails()}
      onSliceSelect={(slice) => inspectPhase(slice.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "本周耗时",
      description: "模拟智能体更新耗时。打开统计详情时暂停更新，收起后继续。",
      file: "agent-time-split/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动内容区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "agent-time-split/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入遥测接口与分段回调",
      description:
        "data 直接传入后端遥测响应，经 adapter 转为 TimeSlice 列表；演示 palette、formatValue、labels 与 onSliceSelect。",
      file: "agent-time-split/adapter.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑布局",
      description: "自定义图标、颜色、刻度数量和时间格式。重试仅用时两秒，仍保留一根刻度。",
      file: "agent-time-split/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentTimeSplitData | TSource",
      defaultValue: "—",
      description:
        "按展示顺序传入含 id、label、ms 与可选 color 的分段列表；负数与非有限值按零处理，缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentTimeSplitData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentTimeSplitData；提供时 data 可以是任意结构。",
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
      type: "Partial<AgentTimeSplitLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（默认标题、右上角按钮文字、读屏名称与状态文案等）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"Agent Time Split"',
      description: "卡片标题。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "秒表图标",
      description: "标题前的图标，传 null 隐藏。",
    },
    {
      name: "ticks",
      type: "number",
      defaultValue: "60",
      description: "刻度数限制在 12 至 160。非零分段较多时自动增加刻度，最多 160 根。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "让第一段的最后一根刻度闪烁。实际耗时由调用方更新。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置色板",
      description: "分段未指定 color 时依次使用的颜色。",
    },
    {
      name: "activeId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前高亮分段 id。",
    },
    {
      name: "defaultActiveId",
      type: "string",
      defaultValue: "—",
      description: "非受控的初始高亮分段 id。",
    },
    {
      name: "formatValue",
      type: "(ms: number) => string",
      defaultValue: "自动时长格式",
      description: "统一格式化合计与各项耗时。",
    },
    {
      name: "onActiveIdChange",
      type: "(id: string | undefined) => void",
      defaultValue: "—",
      description: "悬停或聚焦导致高亮分段变化时触发。",
    },
    {
      name: "onSliceSelect",
      type: "(slice: TimeSlice) => void",
      defaultValue: "—",
      description: "点击某分段明细时回调对应的原始 TimeSlice。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "提供时右上角显示操作按钮，点击时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "Tab 可逐项聚焦分段按钮，按钮暴露 aria-pressed，读屏器会播报名称、时长和百分比。",
    "卡片宽度不足 416 像素时，名称移到每项占比旁；开启减少动态效果后，刻度静态显示。",
  ],
};
