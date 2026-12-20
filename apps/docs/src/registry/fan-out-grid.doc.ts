/**
 * FanoutGrid 的文档数据：示例清单、API 表格与可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const FAN_OUT_GRID_DOC: ComponentDoc = {
  slug: "fan-out-grid",
  name: "FanoutGrid",
  description:
    "把一次大任务分发给多个 worker 的实时网格：每个任务是一格，数据由使用者提供并可经 adapter 转换，展示进度、费用与剩余时间，支持加载 / 空 / 错误状态、状态筛选、失败重试和键盘/悬停详情。",
  category: "ai",
  registryName: "fan-out-grid",
  usage: `import { FanoutGrid, type FanoutGridData } from "@/components/ui/fan-out-grid";

interface QueueResponse {
  jobs: { id: string; target: string; state: "queued" | "running" | "retrying" | "done" | "failed"; cost?: number }[];
}

const toFanoutTasks = (res: QueueResponse): FanoutGridData =>
  res.jobs.map((j) => ({ id: j.id, label: j.target, status: j.state, cost: j.cost }));

export function Run({ response, isLoading, error, refetch, retryIds }: {
  response?: QueueResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  retryIds: (ids: string[]) => void;
}) {
  return (
    <FanoutGrid
      data={response}
      adapter={toFanoutTasks}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRetryFailed={retryIds}
      onSelect={(task) => inspectTask(task)}
      job="Enrich 240 leads"
      workers={16}
      now={4000}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "实时 fan-out 网格",
      description:
        "240 条线索分发给 16 个 worker 的实时 enrichment 运行：格子随时间填充，点击底部状态计数筛选，悬停或键盘查看详情，失败任务可一键重试。",
      file: "fan-out-grid/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动任务面板的加载骨架、空态与错误重试视图；顶部标题与任务说明在各状态下保持可见。",
      file: "fan-out-grid/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有任务队列接口",
      description:
        "data 传入原始队列响应并通过 adapter 转换为 FanoutGridData，同时演示 formatValue、onRetryFailed 与中文 labels 覆盖。",
      file: "fan-out-grid/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "FanoutGridData | TSource",
      defaultValue: "—",
      description: "按格子顺序排列的任务列表；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => FanoutGridData",
      defaultValue: "—",
      description: "将自有队列响应转换为 FanoutGridData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否存在及非空推导。",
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
      description: "顶部汇总条标题。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "分支图标",
      description: "标题前的小图标。",
    },
    {
      name: "job",
      type: "string",
      defaultValue: "—",
      description: '整体任务说明，显示在标题旁，例如 "Enrich 240 leads"。',
    },
    {
      name: "workers",
      type: "number",
      defaultValue: "当前运行中的任务数",
      description: "并发 worker 数，用于根据已完成任务的平均耗时估算剩余时间。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "0",
      description: "当前时钟（毫秒，相对任务开始），用于耗时与剩余时间估算。",
    },
    {
      name: "filter",
      type: "FanoutTaskStatus | null",
      defaultValue: "—",
      description: "受控当前状态筛选值；null 表示显示全部。",
    },
    {
      name: "defaultFilter",
      type: "FanoutTaskStatus | null",
      defaultValue: "null",
      description: "非受控初始状态筛选值。",
    },
    {
      name: "selectedTaskId",
      type: "string | null",
      defaultValue: "—",
      description: "受控固定展示详情的任务 id；null 表示未固定。",
    },
    {
      name: "defaultSelectedTaskId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始固定的任务 id。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元格式",
      description: "覆盖费用格式化；优先级高于 formatValue。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "美元格式",
      description: "覆盖费用数值格式化。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "自动 ms/s/m",
      description: "覆盖任务耗时与剩余时间的格式化。",
    },
    {
      name: "labels",
      type: "Partial<FanoutGridLabels>",
      defaultValue: "默认文案",
      description: "覆盖标题、图例、详情提示、播报模板与数据状态文案。",
    },
    {
      name: "onFilterChange",
      type: "(status: FanoutTaskStatus | null) => void",
      defaultValue: "—",
      description: "点击底部状态计数切换筛选时触发。",
    },
    {
      name: "onRetryFailed",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "存在失败任务时显示重试失败按钮，点击回传所有失败任务 id；未提供时不渲染按钮。",
    },
    {
      name: "onSelect",
      type: "(task: FanoutTask | null) => void",
      defaultValue: "—",
      description: "固定任务详情时回传任务对象，释放固定时回传 null。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态重试按钮回调。",
    },
  ],
  accessibility: [
    "网格是单一 Tab 停靠点（role=group、tabIndex=0），方向键在格子间移动并展示详情，Home/End 跳到首尾；Enter/空格固定或释放详情，Esc 关闭。",
    "当前任务详情通过 aria-describedby 关联到 role=tooltip 浮层；底部状态计数按钮使用 aria-pressed。",
    "运行进度通过 role=status 的礼貌活区按 10% 步进播报；加载态标注 aria-busy，错误态以 role=alert 播报。",
  ],
};
