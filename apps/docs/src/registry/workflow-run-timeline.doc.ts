import type { ComponentDoc } from "./registry.types";

export const WORKFLOW_RUN_TIMELINE_DOC: ComponentDoc = {
  slug: "workflow-run-timeline",
  name: "Workflow Run Timeline",
  category: "ai",
  registryName: "workflow-run-timeline",
  createdAt: "2026-12-20",
  description:
    "多日时间轴自动化工作流运行轨道图。数据由使用者提供并可经 adapter 转换，按阶段语义着色展示多次并发运行、当前时刻标线、人工审批等待态及加载 / 空 / 错误状态。",
  usage: `import {
  WorkflowRunTimeline,
  type WorkflowRunTimelineData,
} from "@/components/ui/workflow-run-timeline";

interface OrchestratorResponse {
  startMs: number;
  endMs: number;
  runs: {
    id: string;
    name: string;
    steps: { id: string; kind: "agent" | "approval"; label: string; start: number; end: number }[];
  }[];
}

const toTimelineData = (res: OrchestratorResponse): WorkflowRunTimelineData => ({
  from: res.startMs,
  to: res.endMs,
  runs: res.runs.map((r) => ({ id: r.id, label: r.name, phases: r.steps })),
});

export function TimelineCard({
  response,
  isLoading,
  error,
  refetch,
  shiftWindow,
}: {
  response?: OrchestratorResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  shiftWindow: (dir: -1 | 1) => void;
}) {
  return (
    <WorkflowRunTimeline
      title="自动化工作流时间轴"
      data={response}
      adapter={toTimelineData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onShift={shiftWindow}
      onOpen={(run) => openRunDetail(run.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多日轨道与时间窗平移",
      description: "点击单条轨道可聚焦高亮并触发回调，底部支持按天切换观察时间窗口。",
      file: "workflow-run-timeline/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "workflow-run-timeline/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有调度记录接口",
      description:
        "data 直接传入后端调度响应并经 adapter 转换，同时演示 formatDate 与阶段图例 labels 覆盖。",
      file: "workflow-run-timeline/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 托盘标题与异常标注",
      description: "Classic 外托盘外观自动统计运行中与计划中数量，清晰标识失败运行。",
      file: "workflow-run-timeline/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "WorkflowRunTimelineData | TSource",
      defaultValue: "—",
      description: "时间轴数据：包含 runs、from、to 与可选 now；缺省或无运行记录时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => WorkflowRunTimelineData",
      defaultValue: "—",
      description: "将自有接口结构转换为 WorkflowRunTimelineData。",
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
      name: "labels",
      type: "Partial<WorkflowRunTimelineLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、摘要、翻页按钮、状态徽标、各阶段图例及数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"自动化工作流时间轴"',
      description: "卡片标题。",
    },
    {
      name: "selectedRunId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前聚焦运行 ID。",
    },
    {
      name: "defaultSelectedRunId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式下的初始聚焦运行 ID。",
    },
    {
      name: "formatDate",
      type: "(timestamp: number) => string",
      defaultValue: "默认地区月/日",
      description: "覆盖时间轴日期刻度与底部时间范围的日期格式化。",
    },
    {
      name: "formatTime",
      type: "(timestamp: number) => string",
      defaultValue: "HH:mm (UTC)",
      description: "覆盖当前时刻标线的时间格式化。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "外观风格。",
    },
    {
      name: "onSelectedRunIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "聚焦运行 ID 变更时触发。",
    },
    {
      name: "onShift",
      type: "(dir: -1 | 1) => void",
      defaultValue: "—",
      description: "提供时渲染左右平移时间窗按钮，点击回调平移方向。",
    },
    {
      name: "onOpen",
      type: "(run: WorkflowRun) => void",
      defaultValue: "—",
      description: "点击运行轨道时回调对应运行对象。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "时间轴横向滚动区声明 tabIndex={0} 与焦点环，窄屏下可通过键盘方向键水平浏览。",
    "每条运行轨道采用原生 button 并暴露 aria-pressed 与含待处理提示的完整 aria-label。",
  ],
};
