/**
 * DiffTimeline 的文档数据：动态示例、API 表格与可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DIFF_TIMELINE_DOC: ComponentDoc = {
  slug: "diff-timeline",
  name: "Diff Timeline",
  description:
    "以叠加面积曲线与逐文件差异条回放智能体运行：新增与删除随时间累积、净值虚线贯穿其间；数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态与键盘差异浏览。",
  category: "ai",
  registryName: "diff-timeline",
  usage: `import { DiffTimeline, type DiffTimelineData } from "@/components/ui/diff-timeline";

interface RunStreamResponse {
  worker: { id: string; name: string };
  pr: string;
  patches: { sec: number; path: string; ins: number; del: number }[];
}

const toDiffTimeline = (res: RunStreamResponse): DiffTimelineData => ({
  agent: res.worker,
  context: res.pr,
  edits: res.patches.map((p) => ({ at: p.sec, file: p.path, added: p.ins, removed: p.del })),
});

export function PullRequestRun({ response, isLoading, error, refetch }: {
  response?: RunStreamResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <DiffTimeline
      data={response}
      adapter={toDiffTimeline}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOpenEditChange={(index) => trackInspect(index)}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "PR 回放与实时运行",
      description:
        "Frontend agent 在 PR #214 中依次编辑 7 个文件：实时状态推进时间轴，曲线端点与像素标记呼吸，文件行依次进入、差异条逐段生长；开启减少动态效果时直接展示完成态。",
      file: "diff-timeline/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动图表与文件列表区的加载骨架、空态与错误重试视图；头部代理名称与上下文在各状态下保持可见。",
      file: "diff-timeline/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有运行轨迹接口",
      description:
        "data 直接传入原始运行响应并经 adapter 转换为 DiffTimelineData，同时演示 formatDuration 与中文 labels 覆盖。",
      file: "diff-timeline/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DiffTimelineData | TSource",
      defaultValue: "—",
      description:
        "编辑轨迹数据（含 edits 及可选 agent、context、elapsed、duration、live）；缺省或无编辑时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DiffTimelineData",
      defaultValue: "—",
      description: "将自有接口结构转换为 DiffTimelineData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据及编辑条数推导。",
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
      name: "agent",
      type: "DiffTimelineAgent",
      defaultValue: "data.agent",
      description: "代理身份 { id, name }；id 稳定决定 3×3 像素标记的图案与色调。",
    },
    {
      name: "context",
      type: "string",
      defaultValue: "data.context",
      description: "名称后的安静上下文文本，例如 PR 编号。",
    },
    {
      name: "elapsed",
      type: "number",
      defaultValue: "最后一次编辑时间",
      description: "运行已进行的秒数；晚于该时刻的编辑保持隐藏。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description:
        "仍在写入：像素标记闪烁、曲线端点呼吸、绘制当前时间游标，状态行播报正在编辑的文件。",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "运行时长向上取整到整分钟",
      description: "时间轴总长度（秒）。",
    },
    {
      name: "maxRows",
      type: "number",
      defaultValue: "7",
      description: "文件列表滚动前显示的行数，卡片高度保持不变。",
    },
    {
      name: "openEdit",
      type: "number | null",
      defaultValue: "—",
      description: "受控打开的编辑在 edits 数组中的索引；null 表示关闭。",
    },
    {
      name: "defaultOpenEdit",
      type: "number | null",
      defaultValue: "null",
      description: "非受控模式下初始打开的编辑索引。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑数值格式",
      description: "覆盖增删行数与 Y 轴刻度数值格式。",
    },
    {
      name: "formatDuration",
      type: "(seconds: number) => string",
      defaultValue: "m:ss",
      description: "覆盖 X 轴刻度、耗时汇总与浮层时间格式。",
    },
    {
      name: "labels",
      type: "Partial<DiffTimelineLabels>",
      defaultValue: "默认文案",
      description: "覆盖组件内部生成文案、读屏标签与数据状态文案。",
    },
    {
      name: "onOpenEditChange",
      type: "(index: number | null) => void",
      defaultValue: "—",
      description: "悬停图表、键盘步进或 Esc 关闭导致打开的编辑变化时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态重试按钮回调。",
    },
  ],
  accessibility: [
    "图表是单个可聚焦分组（role=group），方向键逐条浏览编辑，Home/End 跳到首尾，Esc 关闭差异浮层。",
    "差异浮层是常驻的 polite live region：打开时读出文件、时间、累计增删与变更行；加载态标注 aria-busy，错误态以 role=alert 播报。",
    "动效全部包在 prefers-reduced-motion: no-preference 中，减少动态效果时自动关闭。",
  ],
};
