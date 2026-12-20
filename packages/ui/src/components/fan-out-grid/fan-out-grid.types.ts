/**
 * FanoutGrid 的公开类型：数据模型、文案、事件与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 单个任务的状态，对应网格格子的颜色与图例。 */
export type FanoutTaskStatus = "queued" | "running" | "retrying" | "done" | "failed";

/** 网格里的一个任务；start / end 是相对任务开始时刻的毫秒数。 */
export interface FanoutTask {
  /** 稳定标识，用于重试与选中回调。 */
  id: string;
  /** 格子详情里显示的名称。 */
  label: string;
  /** 当前状态。 */
  status: FanoutTaskStatus;
  /** 处理该任务的 worker 名称。 */
  worker?: string;
  /** 开始时间（毫秒，相对任务开始）。 */
  start?: number;
  /** 结束时间（毫秒，相对任务开始）。 */
  end?: number;
  /** 该任务费用。 */
  cost?: number;
  /** 尝试次数；大于等于 2 时显示在详情里。 */
  attempts?: number;
  /** 任务产出摘要。 */
  result?: string;
  /** 失败或重试原因。 */
  error?: string;
}

/** 组件数据模型：按格子顺序排列的任务列表。 */
export type FanoutGridData = readonly FanoutTask[];

/** 组件内部生成的全部文案；含变量的文案为函数。 */
export interface FanoutGridLabels extends DataStateLabels {
  title: string;
  showOnly: string;
  retryFailed: string;
  waitingForWorker: string;
  attempts: (count: number) => string;
  etaLeft: (duration: string) => string;
  elapsedSoFar: (duration: string) => string;
  allDone: string;
  finished: string;
  gridAria: (count: number) => string;
  progressAnnouncement: (done: number, total: number, failed: number) => string;
  statuses: Record<FanoutTaskStatus, string>;
  legendStatuses: Record<FanoutTaskStatus, string>;
}

export interface FanoutGridBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 整体任务说明，显示在标题旁。 */
  job?: string;
  /** 并发 worker 数；缺省时取当前运行中的任务数。 */
  workers?: number;
  /** 当前时钟（毫秒，相对任务开始），用于耗时与剩余时间估算。 */
  now?: number;
  /** 受控状态筛选值；null 表示不筛选。 */
  filter?: FanoutTaskStatus | null;
  /** 非受控初始状态筛选值。 */
  defaultFilter?: FanoutTaskStatus | null;
  /** 状态筛选变更回调。 */
  onFilterChange?: (status: FanoutTaskStatus | null) => void;
  /** 受控固定的任务 id；null 表示未固定。 */
  selectedTaskId?: string | null;
  /** 非受控初始固定的任务 id。 */
  defaultSelectedTaskId?: string | null;
  /** 存在失败任务时显示重试失败按钮，点击回传失败任务 id 列表；未提供时不渲染按钮。 */
  onRetryFailed?: (ids: string[]) => void;
  /** 点击或按 Enter / 空格固定任务时回传任务；释放时回传 null。 */
  onSelect?: (task: FanoutTask | null) => void;
  /** 覆盖费用数值格式化（别名 formatValue 亦可）。 */
  formatCost?: (amount: number) => string;
  /** 覆盖费用数值格式化（标准命名，优先级低于 formatCost）。 */
  formatValue?: (amount: number) => string;
  /** 覆盖耗时（毫秒）格式化。 */
  formatDuration?: (ms: number) => string;
  /** 顶部标题；省略时取 labels.title。 */
  title?: ReactNode;
  /** 标题前的小图标。 */
  icon?: ReactNode;
  /** 覆盖组件内部文案与状态文案。 */
  labels?: Partial<FanoutGridLabels>;
}

export type FanoutGridProps<TSource = FanoutGridData> = FanoutGridBaseProps &
  DataSourceProps<FanoutGridData, TSource>;
