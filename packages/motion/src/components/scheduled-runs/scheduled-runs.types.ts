import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ScheduledRunsSurface = "clean" | "classic";
export type ScheduledRunsMode = "auto" | "manual";

/** 网格坐标：days 与 sessions 的下标 */
export interface ScheduledSlot {
  day: number;
  session: number;
}

/** 待排程任务：组件数据模型的列表条目 */
export interface ScheduledTask {
  id: string;
  title: string;
  /** 占用单时段配额的百分比，超过 limit 时自动跨时段拆分 */
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  /** 已固定的时段 */
  at?: ScheduledSlot;
}

/** 排入网格的任务片段 */
export interface ScheduledPart {
  key: string;
  taskId: string;
  title: string;
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  day: number;
  session: number;
  partIndex: number;
  partCount: number;
  /** 来自任务 at 字段的固定片段 */
  pinned: boolean;
}

export interface ScheduledDay {
  name: string;
  date?: string;
}

/** 组件内部生成的全部文案，继承数据状态文案 */
export interface ScheduledRunsLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  modeGroup: string;
  auto: string;
  manual: string;
  /** 任务未指定 agent 时的占位名 */
  agentFallback: string;
  agentFilter: string;
  taskCount: (count: number) => string;
  pendingQueue: string;
  allScheduled: string;
  placeHere: (free: number) => string;
  moveHere: string;
  unschedule: string;
  usageDetail: (usage: number) => string;
}

export interface ScheduledRunsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 排程日期列 */
  days: readonly (string | ScheduledDay)[];
  /** 每日时段分组标签 */
  sessions: readonly string[];
  /** 当前所处时段，之前的时段不可排入 */
  now?: ScheduledSlot;
  /** 单时段配额上限 */
  limit?: number;
  /** 跨时段拆分的最小片段 */
  minPiece?: number;
  /** 代理筛选项；缺省时从任务 agent 汇总 */
  agents?: readonly { name: string }[];
  /** 受控的排程模式 */
  mode?: ScheduledRunsMode;
  /** 非受控的初始排程模式 */
  defaultMode?: ScheduledRunsMode;
  onModeChange?: (mode: ScheduledRunsMode) => void;
  /** 受控的代理筛选，null 表示不筛选 */
  agentFilter?: string | null;
  /** 非受控的初始代理筛选 */
  defaultAgentFilter?: string | null;
  onAgentFilterChange?: (agent: string | null) => void;
  /** 标题 */
  title?: ReactNode;
  note?: ReactNode;
  /** 切换到自动模式时回调自动排布结果 */
  onScheduled?: (parts: ScheduledPart[]) => void;
  /** 手动模式下把待排任务放入时段后回调 */
  onPlace?: (task: ScheduledTask, parts: ScheduledPart[]) => void;
  /** 提供时手动模式下选中片段可移到其他时段 */
  onMove?: (part: ScheduledPart, to: ScheduledSlot) => void;
  /** 提供时手动模式下选中片段可移出排期 */
  onUnschedule?: (taskId: string) => void;
  surface?: ScheduledRunsSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ScheduledRunsLabels>;
}

export type ScheduledRunsProps<TSource = readonly ScheduledTask[]> = ScheduledRunsBaseProps &
  DataSourceProps<readonly ScheduledTask[], TSource>;
