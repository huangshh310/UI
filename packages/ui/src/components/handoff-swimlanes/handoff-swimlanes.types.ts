import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SwimLaneKind = "person" | "agent" | "tool";

export type SwimLaneTone = "ink" | "blue" | "violet" | "teal" | "green" | "orange" | "rose";

export type SwimTaskStatus = "queued" | "active" | "waiting" | "done" | "failed" | "skipped";

export type SwimTaskKind = "task" | "gate" | "start" | "end";

export type SwimRunStatus = "idle" | "running" | "waiting" | "done" | "failed";

export type SwimlanesSurface = "clean" | "classic";

export interface SwimLane {
  id: string;
  name: string;
  kind?: SwimLaneKind;
  role?: string;
  logo?: ReactNode;
  tone?: SwimLaneTone;
  description?: string;
}

export interface SwimTask {
  id: string;
  lane: string;
  title: string;
  status?: SwimTaskStatus;
  kind?: SwimTaskKind;
  /** 前驱任务 ID 列表；省略时承接上一项，传 [] 表示独立起点 */
  after?: readonly string[];
  duration?: string;
  detail?: string;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface HandoffSwimlanesData {
  lanes: readonly SwimLane[];
  tasks: readonly SwimTask[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface HandoffSwimlanesLabels extends DataStateLabels {
  title: string;
  runStatus: Record<SwimRunStatus, string>;
  taskStatus: Record<SwimTaskStatus, string>;
  laneKind: Record<SwimLaneKind, string>;
  taskKind: Record<SwimTaskKind, string>;
  progress: (done: string, total: string) => string;
  announceStatus: (statusLabel: string, done: string, total: string) => string;
  from: string;
  to: string;
  approve: string;
  reject: string;
  closeTaskCard: string;
  closeLaneCard: string;
  laneActive: string;
  laneIdle: string;
  statTasks: string;
  statDone: string;
  statHandedIn: string;
  statHandedOut: string;
}

export interface HandoffSwimlanesBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children" | "onSelect">, DataStatusProps {
  title?: ReactNode;
  surface?: SwimlanesSurface;
  /** 单条泳道高度（px），默认 60，最小 48 */
  laneHeight?: number;
  /** 限高模式：提供后超出宽度时锁定左侧泳道栏并允许横向滚动 */
  fitHeight?: number;
  /** 受控的当前展开任务 ID；null 表示无展开 */
  selectedTaskId?: string | null;
  /** 非受控的初始展开任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 展开任务 ID 变化时触发 */
  onSelectedTaskIdChange?: (taskId: string | null) => void;
  /** 覆盖数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<HandoffSwimlanesLabels>;
  /** 展开或关闭任务详情时触发 */
  onSelect?: (task: SwimTask | null) => void;
  /** 审批门处于 waiting 态点击批准时触发；未提供时不渲染批准按钮 */
  onApprove?: (task: SwimTask) => void;
  /** 审批门处于 waiting 态点击拒绝时触发；未提供时不渲染拒绝按钮 */
  onReject?: (task: SwimTask) => void;
}

export type HandoffSwimlanesProps<TSource = HandoffSwimlanesData> = HandoffSwimlanesBaseProps &
  DataSourceProps<HandoffSwimlanesData, TSource>;
