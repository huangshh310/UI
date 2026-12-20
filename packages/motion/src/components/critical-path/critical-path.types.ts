import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export interface CriticalLane {
  id: string;
  name: string;
  model?: string;
  logo?: ReactNode;
  color?: string;
  person?: boolean;
}

export type CriticalSpanKind = "llm" | "tool" | "agent";

export interface CriticalSpan {
  id: string;
  name: string;
  lane: string;
  kind: CriticalSpanKind;
  duration: number;
  start?: number;
  deps?: readonly string[];
  logo?: ReactNode;
  detail?: ReactNode;
  failed?: boolean;
}

/** 组件数据模型：泳道与任务 */
export interface CriticalPathData {
  lanes: readonly CriticalLane[];
  spans: readonly CriticalSpan[];
}

/** 假设调整：被改动任务的耗时与所在泳道 */
export interface CriticalPathEdits {
  /** 任务 ID → 调整后的耗时（毫秒） */
  durations: Readonly<Record<string, number>>;
  /** 任务 ID → 调整后的泳道 ID */
  lanes: Readonly<Record<string, string>>;
}

/** 编辑完成或复位后的推演结果 */
export interface CriticalWhatIf extends CriticalPathEdits {
  durations: Record<string, number>;
  lanes: Record<string, string>;
  end: number;
  baseEnd: number;
  critical: string[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CriticalPathLabels extends DataStateLabels {
  /** 未提供 title 时的运行名称，同时作为时间轴的无障碍名称 */
  title: string;
  /** 标题下方的关键路径摘要 */
  summary: (count: number, total: string, end: string) => string;
  reset: string;
  /** 泳道列表头 */
  laneHeader: string;
  /** 首次编辑前的操作提示 */
  hint: string;
  /** 结束时间变化：delta 为毫秒差，duration 为已格式化的绝对值 */
  difference: (delta: number, duration: string) => string;
  /** 编辑后读屏播报 */
  announce: (change: string, critical: readonly string[]) => string;
  was: (duration: string) => string;
  failed: string;
  onCriticalPath: string;
  slack: (duration: string) => string;
  kinds: Record<CriticalSpanKind, string>;
  durationTerm: string;
  slackTerm: string;
  noSlack: string;
  slackDetail: (duration: string) => string;
  after: string;
  unblocks: string;
}

export interface CriticalPathBaseProps
  extends Omit<ComponentProps<"div">, "onChange" | "children" | "defaultValue">, DataStatusProps {
  /** 键盘每次调整的毫秒数 */
  step?: number;
  /** 受控的假设调整 */
  edits?: CriticalPathEdits;
  /** 非受控的初始假设调整 */
  defaultEdits?: CriticalPathEdits;
  /** 编辑完成或复位后回调推演结果 */
  onEditsChange?: (whatIf: CriticalWhatIf) => void;
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<CriticalPathLabels>;
}

export type CriticalPathProps<TSource = CriticalPathData> = CriticalPathBaseProps &
  DataSourceProps<CriticalPathData, TSource>;
