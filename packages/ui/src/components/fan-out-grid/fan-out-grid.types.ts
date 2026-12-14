/**
 * FanoutGrid 的公开类型：把一次大任务分发给多个 worker 的实时网格。
 */
import type { ComponentProps, ReactNode } from "react";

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

export interface FanoutGridProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** 按格子顺序排列的任务列表。 */
  tasks: readonly FanoutTask[];
  /** 整体任务说明，显示在标题旁。 */
  job?: string;
  /** 并发 worker 数；缺省时取当前运行中的任务数。 */
  workers?: number;
  /** 当前时钟（毫秒，相对任务开始），用于耗时与剩余时间估算。 */
  now?: number;
  /** 存在失败任务时显示 Retry failed，并回传失败任务 id。 */
  onRetry?: (ids: string[]) => void;
  /** 点击或按 Enter / 空格固定任务时回传任务；释放时回传 null。 */
  onSelect?: (task: FanoutTask | null) => void;
  /** 格式化所有费用，默认美元。 */
  formatCost?: (amount: number) => string;
  /** 顶部标题，默认 "Fan-out"。 */
  title?: string;
  /** 标题前的小图标。 */
  icon?: ReactNode;
}
